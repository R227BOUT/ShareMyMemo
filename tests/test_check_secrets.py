"""scripts/check_secrets.py: secret-shaped tokens are caught in the tree and in git history, while the fake
fixtures the test suite uses are reported as placeholders and do not fail the run."""

import importlib.util
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "scripts" / "check_secrets.py"
_spec = importlib.util.spec_from_file_location("check_secrets", SCRIPT)
check_secrets = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(check_secrets)

# Fixtures are assembled at run time so this file itself holds no literal a scanner would flag.
FIXTURES = [p + k for p, k in [
    ("AIza", "SyMETAKEY" + "z" * 26),
    ("sk-ant-", "api03-TITLEKEY" + "x" * 16),
    ("ghp_", "NAMEKEY" + "a" * 21),
    ("AKIA", "PATHKEY123456789"),
    ("xoxb-", "1234567890-CWDKEY" + "ab" * 5),
    ("sk-proj-", "TIMEKEY" + "y" * 17),
    ("github_pat_", "IDKEY_" + "a" * 22),
]]
# Not a fixture: random-looking characters (AIza + 35), no placeholder word, no filler run.
REAL_LOOKING = "AIza" + "SyB7kQ2mXr9TpL4vNc8WgJ3HfD6sYqE1uVh"
assert len(REAL_LOOKING) == 39


@pytest.mark.parametrize("token", FIXTURES)
def test_known_test_fixtures_are_placeholders(token):
    assert check_secrets.is_placeholder(token)


def test_a_random_looking_key_is_not_a_placeholder():
    assert not check_secrets.is_placeholder(REAL_LOOKING)


def test_scan_text_reports_kind_line_and_placeholder_flag():
    findings = check_secrets.scan_text("first line\nkey " + REAL_LOOKING + " here\n", "notes.txt")
    assert len(findings) == 1
    assert findings[0]["kind"] == "Google API key"
    assert findings[0]["where"] == "notes.txt:2"
    assert findings[0]["placeholder"] is False


def test_report_fails_only_for_real_looking_secrets(capsys):
    fake = check_secrets.scan_text(FIXTURES[0], "tests/test_x.py")
    assert check_secrets.report(fake) == 0
    assert "0 real-looking secret(s), 1 known test placeholder(s)" in capsys.readouterr().out

    real = check_secrets.scan_text(REAL_LOOKING, "src/app.py")
    assert check_secrets.report(real) == 1
    out = capsys.readouterr().out
    assert "REAL SECRET?" in out
    assert "::error::" in out
    assert REAL_LOOKING not in out  # the report masks the token


def _git(repo: Path, *args: str) -> None:
    subprocess.run(["git", "-C", str(repo), "-c", "user.name=Test", "-c", "user.email=test@example.com", *args],
                   check=True, capture_output=True)


@pytest.mark.skipif(shutil.which("git") is None, reason="needs git")
def test_placeholders_in_history_pass_and_a_real_key_in_history_fails(tmp_path, monkeypatch, capsys):
    repo = tmp_path / "repo"
    repo.mkdir()
    _git(repo, "init", "-q")
    (repo / "tests").mkdir()
    (repo / "tests" / "test_fixture.py").write_text(FIXTURES[0] + "\n", encoding="utf-8")
    _git(repo, "add", ".")
    _git(repo, "commit", "-q", "-m", "add fixture")
    # Removed from the working tree afterwards, but still in history (exactly how the GitHub alert arose).
    (repo / "tests" / "test_fixture.py").write_text("KEYS = []\n", encoding="utf-8")
    _git(repo, "commit", "-q", "-am", "assemble at run time")

    assert check_secrets.main(["--root", str(repo)]) == 0
    assert check_secrets.main(["--root", str(repo), "--history"]) == 0
    out = capsys.readouterr().out
    assert "test placeholder" in out and "1 known test placeholder(s)" in out

    (repo / "src.py").write_text("KEY = " + REAL_LOOKING + "\n", encoding="utf-8")
    _git(repo, "add", "src.py")
    _git(repo, "commit", "-q", "-m", "oops")
    (repo / "src.py").unlink()  # gone from the tree, still in history
    _git(repo, "commit", "-q", "-am", "remove")
    assert check_secrets.main(["--root", str(repo)]) == 0
    assert check_secrets.main(["--root", str(repo), "--history"]) == 1
    assert "REAL SECRET?" in capsys.readouterr().out
