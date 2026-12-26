"""ShareMyMemo (2026): the default memory folder is ~/ShareMyMemo and the state folder inside a vault is
.sharemymemo. Folders written by earlier versions (~/OpenMyMemo, .openmymemo/ and .openmymemo-backup) keep working
and are carried over automatically."""

from __future__ import annotations

from pathlib import Path

from openmymemo import appfiles
from openmymemo.vault import Vault, default_home_vault, vault_path


def test_the_default_folder_is_sharemymemo(tmp_path, monkeypatch):
    monkeypatch.setenv("HOME", str(tmp_path))
    monkeypatch.setenv("USERPROFILE", str(tmp_path))
    assert default_home_vault() == tmp_path / "ShareMyMemo"
    assert vault_path(None) == tmp_path / "ShareMyMemo"


def test_a_computer_with_only_the_old_default_folder_keeps_using_it(tmp_path, monkeypatch):
    monkeypatch.setenv("HOME", str(tmp_path))
    monkeypatch.setenv("USERPROFILE", str(tmp_path))
    (tmp_path / "OpenMyMemo").mkdir()
    assert default_home_vault() == tmp_path / "OpenMyMemo"
    # Once the new folder exists it is the default again.
    (tmp_path / "ShareMyMemo").mkdir()
    assert default_home_vault() == tmp_path / "ShareMyMemo"


def test_state_folder_is_sharemymemo(tmp_path):
    v = Vault.create(tmp_path / "vault")
    v.add("identity", "Prefers to be called Sam.")
    assert (tmp_path / "vault" / ".sharemymemo" / "topics.yaml").is_file()
    assert not (tmp_path / "vault" / ".openmymemo").exists()


def test_an_older_folders_state_is_moved_over_on_open(tmp_path):
    root = tmp_path / "vault"
    v = Vault.create(root)
    m = v.add("identity", "Prefers to be called Sam.")
    # Simulate a folder written by an earlier version: state under .openmymemo/.
    (root / ".sharemymemo").rename(root / ".openmymemo")

    reopened = Vault(root)
    assert reopened.is_initialized()
    assert (root / ".sharemymemo").is_dir() and not (root / ".openmymemo").exists()
    assert [(x.id, x.content) for x in reopened.memories()] == [(m.id, "Prefers to be called Sam.")]
    # History and settings moved along with the rest of the state.
    assert (root / ".sharemymemo" / "history.jsonl").is_file()
    assert (root / ".sharemymemo" / "settings.yaml").is_file()


def test_an_existing_old_backup_stays_the_backup(tmp_path):
    config = tmp_path / "mcp.json"
    config.write_text('{"mcpServers": {}}\n', encoding="utf-8")
    legacy = tmp_path / ("mcp.json" + appfiles.LEGACY_BACKUP_SUFFIX)
    legacy.write_text('{"original": true}\n', encoding="utf-8")
    appfiles.backup(config)
    assert legacy.read_text(encoding="utf-8") == '{"original": true}\n'
    assert not (tmp_path / ("mcp.json" + appfiles.BACKUP_SUFFIX)).exists()
    # A fresh file gets the new suffix.
    other = tmp_path / "other.json"
    other.write_text("{}\n", encoding="utf-8")
    appfiles.backup(other)
    assert (tmp_path / ("other.json" + appfiles.BACKUP_SUFFIX)).is_file()
    assert Path(str(other) + appfiles.BACKUP_SUFFIX).exists()
