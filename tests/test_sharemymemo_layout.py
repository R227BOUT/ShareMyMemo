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
    # A real memory folder in the old default, and nothing in the new one.
    (tmp_path / "OpenMyMemo").mkdir()
    (tmp_path / "OpenMyMemo" / "memories").mkdir()
    (tmp_path / "OpenMyMemo" / ".sharemymemo").mkdir()
    (tmp_path / "OpenMyMemo" / ".sharemymemo" / "topics.yaml").write_text("format: 1\n", encoding="utf-8")
    assert default_home_vault() == tmp_path / "OpenMyMemo"
    # An empty (or stray) new folder does not hide the memories the old default holds.
    (tmp_path / "ShareMyMemo").mkdir()
    assert default_home_vault() == tmp_path / "OpenMyMemo"
    # A real memory folder in the new default wins again — the user chose it explicitly in the app.
    (tmp_path / "ShareMyMemo" / "memories").mkdir()
    (tmp_path / "ShareMyMemo" / ".sharemymemo").mkdir()
    (tmp_path / "ShareMyMemo" / ".sharemymemo" / "topics.yaml").write_text("format: 1\n", encoding="utf-8")
    assert default_home_vault() == tmp_path / "ShareMyMemo"


def test_an_empty_old_folder_does_not_win_over_a_real_new_one(tmp_path, monkeypatch):
    monkeypatch.setenv("HOME", str(tmp_path))
    monkeypatch.setenv("USERPROFILE", str(tmp_path))
    (tmp_path / "OpenMyMemo").mkdir()  # exists but holds no memory folder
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
    # The migration is traceable: one activity note, and only one even when the folder is reopened.
    notes = [r for r in reopened.activity() if r.get("action") == "state-migrated"]
    assert len(notes) == 1 and notes[0]["from"] == ".openmymemo" and notes[0]["to"] == ".sharemymemo"
    reopened2 = Vault(root)
    assert len([r for r in reopened2.activity() if r.get("action") == "state-migrated"]) == 1


def test_a_failed_rename_falls_back_to_the_legacy_folder(tmp_path, monkeypatch):
    """The docstring (and CHANGELOG) promise: a rename that can't happen (a lock, permissions) keeps the old
    folder in charge rather than starting an empty .sharemymemo beside it."""
    import pytest as _pytest

    root = tmp_path / "vault"
    v = Vault.create(root)
    m = v.add("identity", "Prefers to be called Sam.")
    (root / ".sharemymemo").rename(root / ".openmymemo")

    real_rename = Path.rename

    def blocked(self, target):  # noqa: ANN001 - matches Path.rename's signature
        if self.name == ".openmymemo" and self.parent == root:
            raise OSError("locked by another process")
        return real_rename(self, target)

    monkeypatch.setattr(Path, "rename", blocked)
    with _pytest.raises(OSError):
        Path(root / ".openmymemo").rename(root / ".sharemymemo")  # the monkeypatch really blocks it
    reopened = Vault(root)
    assert reopened.state_dir == root / ".openmymemo"  # the data's folder stays in charge
    assert [(x.id, x.content) for x in reopened.memories()] == [(m.id, "Prefers to be called Sam.")]
    monkeypatch.undo()  # let the folder be migrated once the lock is gone
    reopened2 = Vault(root)
    assert reopened2.state_dir == root / ".sharemymemo"
    assert [(x.id, x.content) for x in reopened2.memories()] == [(m.id, "Prefers to be called Sam.")]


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
