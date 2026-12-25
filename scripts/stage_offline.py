# Modified by ShareMyMemo (2026): new script staging the offline bundle (Python runtime + wheelhouse).
"""Stage the offline bundle for the desktop app: a Python 3.12 runtime and a wheelhouse.

    python3 scripts/stage_offline.py

Writes desktop/src-tauri/offline/python/ (the CPython 3.12 python-build-standalone runtime for this
machine's platform and architecture) and desktop/src-tauri/offline/wheels/ (openmymemo's own wheel plus
every dependency wheel from uv.lock for CPython 3.12 on this platform). The offline installer variant
bundles the folder as a resource and core.rs builds the environment from it with no network at all;
the standard installer doesn't include it. Runs on the system Python 3.9 on a Mac, so no tomllib.
"""

import os
import platform
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TAURI = ROOT / "desktop" / "src-tauri"
OFFLINE = TAURI / "offline"
STAGE = ROOT / "desktop" / ".offline-stage"
TRIPLES = {("Darwin", "arm64"): "aarch64-apple-darwin", ("Darwin", "x86_64"): "x86_64-apple-darwin",
           ("Windows", "AMD64"): "x86_64-pc-windows-msvc"}


def run(cmd: list[str], **kw) -> None:
    print("+", " ".join(str(c) for c in cmd), flush=True)
    subprocess.run(cmd, check=True, **kw)


def size_mb(path: Path) -> float:
    return sum(p.stat().st_size for p in path.rglob("*") if p.is_file()) / (1024 * 1024)


def main() -> None:
    machine = (platform.system(), platform.machine())
    triple = TRIPLES.get(machine) or sys.exit(f"Unsupported system {machine[0]} on {machine[1]}")
    uv = shutil.which("uv") or sys.exit("uv not found on PATH; install it from https://docs.astral.sh/uv/")

    shutil.rmtree(OFFLINE, ignore_errors=True)
    shutil.rmtree(STAGE, ignore_errors=True)
    python = OFFLINE / "python"
    wheels = OFFLINE / "wheels"
    wheels.mkdir(parents=True)

    # 1. The Python runtime: uv installs CPython 3.12 (python-build-standalone) into a staging folder;
    #    the versioned folder is copied as offline/python (Windows: python.exe, macOS: bin/python3).
    print("Installing CPython 3.12 for the offline runtime...", flush=True)
    env = {**os.environ, "UV_PYTHON_INSTALL_DIR": str(STAGE / "python")}
    run([uv, "python", "install", "3.12"], env=env)
    runtimes = sorted(p for p in (STAGE / "python").iterdir() if p.is_dir() and p.name.startswith("cpython-3.12."))
    if not runtimes:
        sys.exit("uv python install did not leave a CPython 3.12 folder to bundle")
    shutil.copytree(runtimes[-1], python, symlinks=True)

    # 2. The wheelhouse: the locked dependencies (wheels only) and the project's own wheel.
    print("Downloading the dependency wheels...", flush=True)
    reqs = STAGE / "requirements.txt"
    run([uv, "export", "--frozen", "--no-dev", "--no-emit-project", "-o", str(reqs)])
    run([uv, "run", "--no-project", "--python", "3.12", "--with", "pip", "python", "-m", "pip", "download",
         "-r", str(reqs), "-d", str(wheels), "--only-binary=:all:", "--disable-pip-version-check"])
    run([uv, "build", "--wheel", "--out-dir", str(wheels)])

    wheels_count = len(list(wheels.glob("*.whl")))
    shutil.rmtree(STAGE, ignore_errors=True)
    print(f"Staged the offline bundle for {triple}: python {size_mb(python):.1f} MB, "
          f"{wheels_count} wheels {size_mb(wheels):.1f} MB")


if __name__ == "__main__":
    main()
