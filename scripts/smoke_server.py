# Modified by ShareMyMemo (2026): new script: CI smoke test for the real panel server.
"""CI smoke test: start the real `openmymemo serve` HTTP server on a throwaway vault and verify it answers.

    python scripts/smoke_server.py

Uses only the standard library, binds an ephemeral localhost port, sends the X-OpenMyMemo: 1 header the
panel API requires, and always cleans up the server process tree so a failed job cannot hang on teardown.
"""

from __future__ import annotations

import json
import os
import signal
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))
from openmymemo import __version__  # noqa: E402

TIMEOUT_S = 90


def free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def stop_tree(proc: subprocess.Popen) -> None:
    if proc.poll() is not None:
        return
    try:
        if os.name == "nt":
            subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"], capture_output=True, timeout=15)
        else:
            os.killpg(proc.pid, signal.SIGTERM)
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                os.killpg(proc.pid, signal.SIGKILL)
    except Exception as exc:  # cleanup must never mask the real result, but leave a trace
        print(f"warning: process cleanup issue: {exc}")
    try:
        proc.wait(timeout=10)
    except subprocess.TimeoutExpired:
        proc.kill()


def main() -> int:
    port = free_port()
    env = dict(os.environ)
    # Never route local readiness probes through HTTP(S)_PROXY set by CI or a developer machine.
    for key in ("HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "http_proxy", "https_proxy", "all_proxy"):
        env.pop(key, None)
    env["NO_PROXY"] = env["no_proxy"] = "*"

    with tempfile.TemporaryDirectory(prefix="sharemymemo-smoke-") as tmp:
        vault = Path(tmp) / "vault"
        log_path = Path(tmp) / "server.log"
        with log_path.open("wb") as log:
            proc = subprocess.Popen(
                [sys.executable, "-m", "openmymemo", "--vault", str(vault), "serve", "--no-open", "--init",
                 "--port", str(port)],
                cwd=str(ROOT), env=env, stdout=log, stderr=subprocess.STDOUT,
                start_new_session=(os.name != "nt"),
            )
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
            url = f"http://127.0.0.1:{port}/api/state"
            deadline = time.monotonic() + TIMEOUT_S
            last_error = "not started"
            try:
                while time.monotonic() < deadline:
                    code = proc.poll()
                    if code is not None:
                        last_error = f"server exited early with code {code}"
                        break
                    try:
                        req = urllib.request.Request(url, headers={"X-OpenMyMemo": "1"})
                        with opener.open(req, timeout=2) as resp:
                            payload = json.loads(resp.read().decode("utf-8"))
                        assert isinstance(payload, dict), f"unexpected payload type: {type(payload)}"
                        if "version" in payload:
                            assert str(payload["version"]) == __version__, (
                                f"panel version {payload['version']} != package {__version__}")
                        print(f"SMOKE PASS: ShareMyMemo backend served {url} (HTTP 200), version={__version__}, "
                              f"state keys={len(payload)}")
                        return 0
                    except (OSError, ValueError, AssertionError, urllib.error.URLError) as exc:
                        last_error = str(exc)
                        time.sleep(1)
                print(f"SMOKE FAIL: panel did not answer within {TIMEOUT_S}s: {last_error}")
                log.flush()
                print("--- server log tail ---")
                print(log_path.read_bytes().decode("utf-8", errors="replace")[-6000:])
                return 1
            finally:
                stop_tree(proc)


if __name__ == "__main__":
    raise SystemExit(main())
