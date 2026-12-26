# Modified by ShareMyMemo (2026): release artifact names and SHA256SUMS.txt for ShareMyMemo.
"""The release workflow's publish step, run with a stand-in `gh` that records what it would upload."""

import os
import shutil
import stat
import subprocess
from pathlib import Path

import pytest
import yaml

ROOT = Path(__file__).resolve().parent.parent

pytestmark = pytest.mark.skipif(shutil.which("bash") is None or os.name == "nt", reason="needs a POSIX bash")


def publish_script() -> str:
    jobs = yaml.safe_load((ROOT / ".github/workflows/release.yml").read_text())["jobs"]
    [step] = [s for s in jobs["release"]["steps"] if s.get("name") == "Publish the release"]
    return step["run"]


def published(tmp_path: Path, files: list[str]) -> list[str]:
    (tmp_path / "dist").mkdir()
    for name in files:
        (tmp_path / "dist" / name).write_bytes(b"x")
    bin_dir = tmp_path / "bin"
    bin_dir.mkdir()
    gh = bin_dir / "gh"
    gh.write_text('#!/usr/bin/env bash\nprintf "%s\\n" "$@" > "$GH_ARGS"\n')
    gh.chmod(gh.stat().st_mode | stat.S_IEXEC)
    env = {**os.environ, "PATH": f"{bin_dir}{os.pathsep}{os.environ['PATH']}", "GH_ARGS": str(tmp_path / "args"),
           "GITHUB_REF_NAME": "v0.3.0"}
    subprocess.run(["bash", "-e", "-c", publish_script()], cwd=tmp_path, env=env, check=True)
    return [a for a in (tmp_path / "args").read_text().splitlines() if a.startswith("dist/")]


RELEASE = ["ShareMyMemo-0.3.0-arm64.dmg", "ShareMyMemo-0.3.0-x86_64.dmg", "ShareMyMemo-0.3.0-x64-setup.exe",
           "ShareMyMemo-0.3.0-x64-portable.zip", "SHA256SUMS.txt"]


def test_without_the_updater_key_only_the_release_files_are_uploaded(tmp_path):
    assert sorted(published(tmp_path, RELEASE)) == sorted(f"dist/{n}" for n in RELEASE)


def test_with_the_updater_key_the_update_files_and_manifest_are_uploaded_too(tmp_path):
    signed = ["ShareMyMemo-0.3.0-arm64.app.tar.gz", "ShareMyMemo-0.3.0-x86_64.app.tar.gz", "latest.json"]
    uploaded = published(tmp_path, [*RELEASE, *signed, "ShareMyMemo-0.3.0-arm64.app.tar.gz.sig"])
    assert sorted(uploaded) == sorted(f"dist/{n}" for n in [*RELEASE, *signed]), "no .sig: they're in latest.json"


def test_only_standard_builds_are_released():
    jobs = yaml.safe_load((ROOT / ".github/workflows/release.yml").read_text())["jobs"]
    assert "mac-offline" not in jobs and "windows-offline" not in jobs
    assert set(jobs["release"]["needs"]) == {"mac", "windows"}
    steps = [s for s in jobs["release"]["steps"] if str(s.get("uses", "")).startswith("actions/download-artifact")]
    names = {s.get("with", {}).get("name") for s in steps if s.get("with", {}).get("name")}
    patterns = {s.get("with", {}).get("pattern") for s in steps if s.get("with", {}).get("pattern")}
    assert names == {"sharemymemo-windows"} and patterns == {"sharemymemo-dmg-*"}


def test_windows_job_also_packages_the_portable_zip():
    jobs = yaml.safe_load((ROOT / ".github/workflows/release.yml").read_text())["jobs"]
    steps = jobs["windows"]["steps"]
    [step] = [s for s in steps if s.get("name") == "Build the portable zip"]
    run = step["run"]
    assert "portable.flag" in run and "x64-portable.zip" in run
    assert "openmymemo-desktop.exe" in run and "uv.exe" in run and "openmymemo-launcher.exe" in run
