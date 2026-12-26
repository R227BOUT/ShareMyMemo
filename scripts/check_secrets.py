"""ShareMyMemo (2026): scan the working tree (and optionally every commit in history) for real-looking secrets.

    python scripts/check_secrets.py             # tracked files as they are now
    python scripts/check_secrets.py --history   # plus every blob in every branch, tag and reflog-less object

Why this exists: unit tests carry fake credentials shaped like real ones (``AIzaSyMETAKEYzzz...``,
``sk-ant-api03-TITLEKEY...``, ...) to prove the Assistant does not copy keys into memory. GitHub's secret
scanning flags them in public history even though they are placeholders (alert #1, resolved as a false
positive on 2026-12-27). Those known test placeholders are reported here as ``test placeholder`` and do
not fail the run; anything else that matches a real credential format fails it, in the tree and in
history, before a release is cut. Exit code 1 means a real-looking secret was found.
"""

from __future__ import annotations

import argparse
import re
import subprocess
import sys
from pathlib import Path

# High-signal credential formats only: the families the upstream tests use as fixtures, plus private keys.
PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("Google API key", re.compile(r"AIza[0-9A-Za-z_\-]{35}")),
    ("Anthropic API key", re.compile(r"sk-ant-[A-Za-z0-9_\-]{20,}")),
    ("OpenAI API key", re.compile(r"\bsk-(?:proj-)?[A-Za-z0-9_\-]{20,}")),
    ("GitHub token", re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})")),
    ("AWS access key id", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("Slack token", re.compile(r"\bxox[baprs]-[A-Za-z0-9\-]{10,}")),
    ("Private key block", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----")),
]

# Words that mark the fake values the upstream test suite builds at run time (tests/test_assistant_writes_review.py)
# or placeholders in docs and examples.
PLACEHOLDER_WORDS = (
    "TITLEKEY", "NAMEKEY", "PATHKEY", "CWDKEY", "TIMEKEY", "IDKEY", "METAKEY",
    "PLACEHOLDER", "EXAMPLE", "FAKE", "DUMMY", "REDACTED", "NOTAREAL", "YOURKEY", "YOUR_KEY", "YOUR-",
)
# A run of one character eight times or more (xxxxxxx, zzzzzzz, aaaaaaa): real keys do not look like that.
FILLER_RUN = re.compile(r"(.)\1{7,}")
# The same short group repeated four or more times in a row (x9Yx9Yx9Yx9Y, Ab3Ab3Ab3Ab3Ab3), as in test fixtures.
PERIODIC_RUN = re.compile(r"(.{2,5}?)\1{3,}")
# Obvious alphabet or digit sequences (sk-abcdefghij..., AKIA...1234567890).
SEQUENCE = ("ABCDEFGHIJ", "abcdefghij", "1234567890")
MAX_FILE_BYTES = 2 * 1024 * 1024  # skip assets and other big blobs


def is_placeholder(token: str) -> bool:
    """True when ``token`` is one of the known fake fixtures, not a credential someone could use."""
    upper = token.upper()
    if any(word in upper for word in PLACEHOLDER_WORDS):
        return True
    if any(seq in token for seq in SEQUENCE):
        return True
    return bool(FILLER_RUN.search(token) or PERIODIC_RUN.search(token))


def scan_text(text: str, where: str) -> list[dict]:
    """Find credential-shaped tokens in ``text``; ``where`` prefixes each finding for the report."""
    findings: list[dict] = []
    for n, line in enumerate(text.splitlines(), start=1):
        for label, pattern in PATTERNS:
            for m in pattern.finditer(line):
                token = m.group(0)
                findings.append({
                    "kind": label,
                    "token": token,
                    "where": f"{where}:{n}",
                    "placeholder": is_placeholder(token),
                })
    return findings


def _git(root: Path, *args: str) -> bytes:
    return subprocess.run(["git", "-C", str(root), *args], capture_output=True, check=True).stdout


def scan_tree(root: Path) -> list[dict]:
    """Scan every tracked file in the working tree."""
    names = _git(root, "ls-files", "-z").split(b"\0")
    findings: list[dict] = []
    for raw in names:
        if not raw:
            continue
        rel = raw.decode("utf-8", "surrogateescape")
        path = root / rel
        try:
            if path.is_symlink() or not path.is_file() or path.stat().st_size > MAX_FILE_BYTES:
                continue
            data = path.read_bytes()
        except OSError:
            continue
        if b"\0" in data[:4096]:  # binary
            continue
        findings.extend(scan_text(data.decode("utf-8", "replace"), rel))
    return findings


def _blob_paths(root: Path) -> dict[str, str]:
    """Every object reachable from any ref → one path it appears under (blobs only, by path name)."""
    out = _git(root, "rev-list", "--objects", "--all").decode("utf-8", "replace")
    seen: dict[str, str] = {}
    for line in out.splitlines():
        sha, _, path = line.partition(" ")
        if len(sha) == 40 and path and sha not in seen:
            seen[sha] = path
    return seen


def scan_history(root: Path) -> list[dict]:
    """Scan every blob in every branch, tag and other ref (the history GitHub secret scanning looks at)."""
    paths = _blob_paths(root)
    check = subprocess.run(
        ["git", "-C", str(root), "cat-file", "--batch-check=%(objectname) %(objecttype) %(objectsize)"],
        input=("\n".join(paths) + "\n").encode(), capture_output=True, check=True)
    blobs = []
    for line in check.stdout.decode("utf-8", "replace").splitlines():
        sha, kind, size = line.split(" ")
        if kind == "blob" and int(size) <= MAX_FILE_BYTES:
            blobs.append(sha)
    if not blobs:
        return []
    findings: list[dict] = []
    proc = subprocess.run(
        ["git", "-C", str(root), "cat-file", "--batch"],
        input=("\n".join(blobs) + "\n").encode(), capture_output=True, check=True)
    data = proc.stdout
    pos = 0
    while pos < len(data):
        nl = data.index(b"\n", pos)
        header = data[pos:nl].decode("utf-8", "replace").split(" ")
        pos = nl + 1
        if len(header) < 3 or header[1] != "blob":  # missing object: skip the rest of that header line
            continue
        sha, size = header[0], int(header[2])
        content = data[pos:pos + size]
        pos += size + 1  # trailing newline after the object
        if b"\0" in content[:4096]:
            continue
        findings.extend(scan_text(content.decode("utf-8", "replace"), paths.get(sha, sha)))
    return findings


def mask(token: str) -> str:
    """Show enough to recognise a finding without printing a whole credential."""
    return token if len(token) <= 12 else token[:10] + "…"


def dedupe(findings: list[dict]) -> list[dict]:
    seen: set[tuple[str, str]] = set()
    out = []
    for f in findings:
        key = (f["where"], f["token"])  # one token can match two patterns (sk-ant-... is also sk-...)
        if key not in seen:
            seen.add(key)
            out.append(f)
    return out


def report(findings: list[dict], stream=None) -> int:
    """Print findings and return the exit code: 1 only when a real-looking secret was found."""
    stream = stream or sys.stdout  # resolved at call time so redirect_stdout/capsys see the report
    real = [f for f in findings if not f["placeholder"]]
    fake = [f for f in findings if f["placeholder"]]
    for f in sorted(fake, key=lambda x: x["where"]):
        print(f"  test placeholder  {f['kind']:<22} {f['where']}  [{mask(f['token'])}]", file=stream)
    for f in sorted(real, key=lambda x: x["where"]):
        print(f"  REAL SECRET?      {f['kind']:<22} {f['where']}  [{mask(f['token'])}]", file=stream)
    print(f"check_secrets: {len(real)} real-looking secret(s), {len(fake)} known test placeholder(s).", file=stream)
    if real:
        print("::error::A real-looking secret was found; remove it from the files and from history before releasing.",
              file=stream)
    return 1 if real else 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--history", action="store_true", help="also scan every object in git history")
    ap.add_argument("--root", default=".", help="repository root (default: current directory)")
    args = ap.parse_args(argv)
    root = Path(args.root).resolve()
    if not (root / ".git").exists():
        print(f"check_secrets: {root} is not a git repository", file=sys.stderr)
        return 2
    findings = scan_tree(root)
    if args.history:
        findings += scan_history(root)
    return report(dedupe(findings))


if __name__ == "__main__":
    raise SystemExit(main())
