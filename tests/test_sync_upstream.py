# Modified by ShareMyMemo (2026): new tests for the upstream sync helper.
"""Tests for scripts/sync_upstream.py: version parsing, conflict categories and a real local merge."""

from __future__ import annotations

import importlib.util
import json
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "scripts" / "sync_upstream.py"
_spec = importlib.util.spec_from_file_location("sync_upstream", SCRIPT)
assert _spec and _spec.loader
sync_upstream = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(sync_upstream)


def test_verify_fork_passes_on_this_repository():
    checks = sync_upstream.verify_fork(ROOT)
    failed = [(name, fix) for ok, name, fix in checks if not ok]
    assert not failed, failed
    assert len(checks) >= 15


def test_verify_fork_reports_missing_customisations(tmp_path: Path):
    checks = sync_upstream.verify_fork(tmp_path)
    assert all(not ok for ok, _name, _fix in checks)
    assert all(fix for _ok, _name, fix in checks)


def test_parse_version_and_conflict_categories():
    assert sync_upstream.parse_version("v0.6.0") == (0, 6, 0)
    assert sync_upstream.parse_version("0.10.2") == (0, 10, 2)
    assert sync_upstream.parse_version("nightly") is None
    assert sync_upstream.categorize("web/src/locales/zh-CN.ts") == "ui"
    assert sync_upstream.categorize("desktop/src-tauri/windows/hooks.nsh") == "desktop"
    assert sync_upstream.categorize(".github/workflows/release.yml") == "release"
    assert sync_upstream.categorize("src/openmymemo/clients.py") == "core"
    assert sync_upstream.categorize("README.md") == "docs"
    assert sync_upstream.categorize("some/new/file.txt") == "upstream"


def git(cwd: Path, *args: str) -> str:
    result = subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True, check=True)
    return result.stdout.strip()


@pytest.fixture()
def fork(tmp_path: Path) -> tuple[Path, Path]:
    if not shutil.which("git"):
        pytest.skip("git is required")
    upstream = tmp_path / "upstream"
    upstream.mkdir()
    git(upstream, "init", "-b", "main")
    git(upstream, "config", "user.email", "test@example.com")
    git(upstream, "config", "user.name", "Test")
    (upstream / "app.py").write_text("print('upstream 0.5.1')\n")
    git(upstream, "add", ".")
    git(upstream, "commit", "-m", "upstream 0.5.1")
    git(upstream, "tag", "v0.5.1")

    work = tmp_path / "fork"
    git(tmp_path, "clone", str(upstream), str(work))
    git(work, "config", "user.email", "test@example.com")
    git(work, "config", "user.name", "Test")
    git(work, "remote", "add", "upstream", str(upstream))
    (work / "scripts").mkdir()
    shutil.copy(SCRIPT, work / "scripts" / "sync_upstream.py")
    (work / ".upstream-base.json").write_text(json.dumps({
        "remote": "upstream", "tag": "v0.5.1", "local_tag": "upstream-v0.5.1",
        "version": "0.5.1", "commit": git(upstream, "rev-parse", "HEAD"),
    }, indent=2) + "\n")
    git(work, "add", ".")
    git(work, "commit", "-m", "fork baseline")
    return upstream, work


def run_sync(work: Path, *args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, str(work / "scripts" / "sync_upstream.py"), *args],
        cwd=work, capture_output=True, text=True, encoding="utf-8", errors="replace",
    )


def test_check_start_and_finish_clean_merge(fork: tuple[Path, Path]):
    upstream, work = fork
    (upstream / "app.py").write_text("print('upstream 0.6.0')\n")
    (upstream / "new_feature.py").write_text("VALUE = 1\n")
    git(upstream, "add", ".")
    git(upstream, "commit", "-m", "upstream 0.6.0")
    git(upstream, "tag", "v0.6.0")

    checked = run_sync(work, "check", "--json")
    assert checked.returncode == 0, checked.stderr
    payload = json.loads(checked.stdout)
    assert payload["latest_tag"] == "v0.6.0"
    assert payload["update_available"] is True

    started = run_sync(work, "start", "v0.6.0")
    assert started.returncode == 0, started.stdout + started.stderr
    assert git(work, "branch", "--show-current") == "sync/upstream-v0.6.0"
    assert (work / "new_feature.py").is_file()

    finished = run_sync(work, "finish", "--skip-tests", "--skip-verify")
    assert finished.returncode == 0, finished.stdout + finished.stderr
    base = json.loads((work / ".upstream-base.json").read_text())
    assert base["tag"] == "v0.6.0" and base["version"] == "0.6.0"
    parents = git(work, "rev-list", "--parents", "-n", "1", "HEAD").split()
    assert len(parents) == 3  # merge commit with two parents


def test_conflicting_upstream_change_is_grouped_with_advice(fork: tuple[Path, Path]):
    upstream, work = fork
    (work / "README.md").write_text("ShareMyMemo readme\n")
    git(work, "add", ".")
    git(work, "commit", "-m", "fork docs")
    (upstream / "README.md").write_text("upstream readme\n")
    git(upstream, "add", ".")
    git(upstream, "commit", "-m", "upstream docs")
    git(upstream, "tag", "v0.6.1")

    started = run_sync(work, "start", "v0.6.1")
    assert started.returncode == 1
    assert "README.md" in started.stdout
    assert "docs" in started.stdout
    assert "finish" in started.stdout
    # abort returns the fork to a clean main
    assert run_sync(work, "abort").returncode == 0
    assert git(work, "status", "--porcelain") == ""
    assert git(work, "branch", "--show-current") == "main"
