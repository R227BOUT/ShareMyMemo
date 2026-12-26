#!/usr/bin/env python3
# Modified by ShareMyMemo (2026): new helper script to check for and merge upstream OpenMyMemo releases.
"""Check for a newer upstream OpenMyMemo release and merge it into this fork with a guided checklist.

This is a manual, local-only helper: it never runs on a schedule and is not bundled into the app.

Typical flow:
    python scripts/sync_upstream.py check
    python scripts/sync_upstream.py start v0.6.0
    # resolve conflicts listed by the script (or let a clean merge through)
    python scripts/sync_upstream.py finish
    python scripts/sync_upstream.py verify
    git push -u origin HEAD
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_FILE = ROOT / ".upstream-base.json"
STATE_FILE_NAME = "upstream-sync.json"
SEMVER_RE = re.compile(r"^v?(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$")

CATEGORY_ADVICE: dict[str, str] = {
    "ui": (
        "品牌与界面：保留 ShareMyMemo 图标/名称、SHOW_UPSTREAM_CLOUD = false、中文文案与主题样式；"
        "把上游新增文案补进 locales/en.ts、zh-CN.ts、topics.ts、playbook.ts，再跑 vue-tsc 与 vitest。"
    ),
    "desktop": (
        "桌面壳/安装器：保留 ShareMyMemo identifier、图标、Windows windows/hooks.nsh、中文语言包与离线安装分支；"
        "核对上游 Tauri 配置的新字段是否也需要同步。"
    ),
    "release": (
        "发布脚本：保留「只发 3 个标准安装包」的 release.yml（不要恢复 mac-offline / windows-offline）、"
        "SHA256SUMS.txt / latest.json 白名单与 ShareMyMemo 更新源。"
    ),
    "core": (
        "后端：保留 i18n.py、clients.py 国产客户端、web.py 面板语言与归档记忆删除等 ShareMyMemo 改动；"
        "先理解上游逻辑，再补回这些修改。"
    ),
    "docs": "文档：保留 ShareMyMemo 说明、实测数据与上游归属（NOTICE / README）；把上游新版本说明合入 CHANGELOG 顶部。",
    "scripts": "脚本：保留 ShareMyMemo 新增脚本（sync_upstream.py、stage_offline.py 等），核对上游脚本变化。",
    "upstream": "上游新增或未定制文件：通常可以直接采用上游版本：git checkout --theirs <file>，然后跑测试确认。",
}


def git(*args: str, check: bool = True) -> subprocess.CompletedProcess[str]:
    result = subprocess.run(
        ["git", *args],
        cwd=ROOT,
        text=True,
        encoding="utf-8",
        errors="replace",
        capture_output=True,
    )
    if check and result.returncode != 0:
        detail = (result.stderr or result.stdout).strip()
        raise SystemExit(f"git {' '.join(args)} 失败：\n{detail}")
    return result


def git_out(*args: str) -> str:
    return git(*args).stdout.strip()


def git_dir() -> Path:
    path = Path(git_out("rev-parse", "--git-dir"))
    return path if path.is_absolute() else ROOT / path


def load_base() -> dict[str, str]:
    if not BASE_FILE.exists():
        return {"remote": "upstream", "tag": "", "version": "0.0.0", "commit": ""}
    return json.loads(BASE_FILE.read_text(encoding="utf-8"))


def save_base(data: dict[str, str]) -> None:
    BASE_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


def parse_version(tag: str) -> tuple[int, int, int] | None:
    match = SEMVER_RE.match(tag.strip())
    if not match:
        return None
    return int(match.group(1)), int(match.group(2)), int(match.group(3))


def is_prerelease(tag: str) -> bool:
    return "-" in tag


def remote_tags(remote: str, include_prerelease: bool = False) -> list[tuple[str, str, tuple[int, int, int]]]:
    result = git("ls-remote", "--tags", "--refs", remote, check=False)
    if result.returncode != 0:
        detail = (result.stderr or result.stdout).strip()
        raise SystemExit(
            f"无法读取上游仓库 {remote!r} 的标签：\n{detail}\n"
            "请检查网络/代理，或确认 git remote -v 中存在 upstream（默认 https://github.com/MyMemoAI/openmymemo.git）。"
        )
    tags: list[tuple[str, str, tuple[int, int, int]]] = []
    for line in result.stdout.splitlines():
        if "\t" not in line:
            continue
        sha, ref = line.split("\t", 1)
        if not ref.startswith("refs/tags/"):
            continue
        tag = ref.removeprefix("refs/tags/")
        version = parse_version(tag)
        if not version or (is_prerelease(tag) and not include_prerelease):
            continue
        tags.append((tag, sha, version))
    return tags


def latest_upstream(remote: str, include_prerelease: bool = False) -> tuple[str, str, tuple[int, int, int]] | None:
    tags = remote_tags(remote, include_prerelease)
    if not tags:
        return None
    return max(tags, key=lambda item: item[2])


def check_payload(remote: str) -> dict[str, object]:
    base = load_base()
    latest = latest_upstream(remote)
    base_version = parse_version(str(base.get("version", "0.0.0"))) or (0, 0, 0)
    if not latest:
        return {"base": base, "latest": None, "update_available": False, "base_version": base.get("version", "")}
    tag, sha, version = latest
    return {
        "base": base,
        "base_version": base.get("version", ""),
        "latest_tag": tag,
        "latest_version": ".".join(map(str, version)),
        "latest_commit": sha,
        "update_available": version > base_version,
    }


def categorize(path: str) -> str:
    norm = path.replace("\\", "/")
    if norm in {
        ".github/workflows/release.yml",
        ".github/workflows/ci.yml",
        ".github/workflows/upstream-check.yml",
        "scripts/update_manifest.py",
        "pyproject.toml",
        "web/package.json",
        "desktop/package.json",
        "tests/test_release_workflow.py",
        "tests/test_packaging.py",
    }:
        return "release"
    if norm.startswith(("web/src/", "src/openmymemo/static/")) or norm in {"web/index.html", "web/vite.config.ts"}:
        return "ui"
    if norm.startswith(("desktop/", "desktop/splash/")):
        return "desktop"
    if norm.startswith("src/openmymemo/"):
        return "core"
    if norm in {"README.md", "CHANGELOG.md", "NOTICE", "PRIVACY.md", "SECURITY.md", "AGENTS.md"} or norm.startswith("docs/"):
        return "docs"
    if norm.startswith("scripts/"):
        return "scripts"
    return "upstream"


def unmerged_files() -> list[str]:
    out = git_out("diff", "--name-only", "--diff-filter=U")
    return [line for line in out.splitlines() if line.strip()]


def print_conflicts(files: list[str]) -> None:
    groups: dict[str, list[str]] = {}
    for path in files:
        groups.setdefault(categorize(path), []).append(path)
    print(f"\n有 {len(files)} 个文件冲突，按 ShareMyMemo 的改动类型分组：\n")
    order = ["ui", "desktop", "release", "core", "docs", "scripts", "upstream"]
    for key in order:
        if key not in groups:
            continue
        print(f"### {key}（{len(groups[key])}）")
        print(CATEGORY_ADVICE[key])
        for path in sorted(groups[key]):
            print(f"  - {path}")
        print()
    print("解决冲突后：git add <已解决的文件>，然后运行 python scripts/sync_upstream.py finish")
    print("想放弃本次合并：python scripts/sync_upstream.py abort（或 git merge --abort）")


def verify_fork(root: Path = ROOT) -> list[tuple[bool, str, str]]:
    """Check that ShareMyMemo's customisations survived an upstream merge / conflict resolution."""
    checks: list[tuple[bool, str, str]] = []

    def add(ok: bool, name: str, fix: str) -> None:
        checks.append((ok, name, fix))

    def text_of(rel: str) -> str:
        path = root / rel
        return path.read_text("utf-8", errors="replace") if path.is_file() else ""

    def has(rel: str, *needles: str) -> bool:
        text = text_of(rel)
        return bool(text) and all(needle in text for needle in needles)

    add(has("web/src/smm.ts", "ShareMyMemo", "extraStrings"), "品牌/语言覆盖层 web/src/smm.ts", "恢复 ShareMyMemo 品牌覆盖与 zh/en 语言层")
    add((root / "web/src/smm.css").is_file(), "界面样式覆盖层 web/src/smm.css", "恢复 ShareMyMemo 主题与交互动效样式")
    add(has("web/src/config.ts", "SHOW_UPSTREAM_CLOUD = false"), "默认隐藏上游 Cloud 推广", "把 SHOW_UPSTREAM_CLOUD 设回 false")
    add(has("web/index.html", "<title>ShareMyMemo</title>"), "面板标题 ShareMyMemo", "改回 <title>ShareMyMemo</title>")
    add(has("web/src/App.vue", "ShareMyMemo", "PlaybookView"), "侧栏品牌与场景话术路由", "保留 App.vue 的 ShareMyMemo 品牌字与 PlaybookView 路由")
    add((root / "web/src/views/PlaybookView.vue").is_file(), "场景话术页 PlaybookView.vue", "恢复 PlaybookView 与 locales/playbook.ts")
    add(
        (root / "web/src/locales/zh-CN.ts").is_file()
        and (root / "web/src/locales/topics.ts").is_file()
        and (root / "web/src/locales/en-extra.ts").is_file(),
        "中文语言包与主题映射",
        "恢复 locales/zh-CN.ts、topics.ts、en-extra.ts",
    )
    add(
        has("desktop/src-tauri/tauri.windows.conf.json", "SimpChinese", "installerHooks", "uninstallerIcon"),
        "Windows 安装器中文界面与钩子配置",
        "恢复 tauri.windows.conf.json 的 languages / installerHooks / uninstallerIcon",
    )
    add(
        has("desktop/src-tauri/windows/hooks.nsh", "NSIS_HOOK_POSTINSTALL", "SHChangeNotify", "CreateShortcut"),
        "快捷方式图标刷新钩子 hooks.nsh",
        "恢复 desktop/src-tauri/windows/hooks.nsh",
    )
    add(
        has("desktop/src-tauri/tauri.conf.json", "io.github.r227bout.sharemymemo", "R227BOUT/ShareMyMemo"),
        "桌面标识与自动更新源",
        "保留 ShareMyMemo identifier 与更新地址",
    )
    add((root / "desktop/src-tauri/icons/icon.ico").is_file(), "ShareMyMemo 图标文件", "恢复 icons 目录与 splash/logo")
    add(has("desktop/splash/index.html", "<title>ShareMyMemo</title>"), "启动页 ShareMyMemo 品牌", "保留启动页标题与名称")
    release = text_of(".github/workflows/release.yml")
    add(
        "needs: [mac, windows]" in release and "mac-offline:" not in release and "windows-offline:" not in release,
        "Release 只发 3 个标准安装包",
        "恢复 release.yml：needs: [mac, windows]，删除 mac-offline / windows-offline",
    )
    add(has("src/openmymemo/i18n.py", "zh"), "服务端中英文案模块 i18n.py", "恢复 src/openmymemo/i18n.py 及 web.py 语言中间件")
    clients = text_of("src/openmymemo/clients.py")
    add(
        all(name in clients for name in ("workbuddy", "doubao-work", "zcode", "qoder-cn", "lobsterai", "dumate")),
        "国产 MCP 客户端卡片",
        "把 WorkBuddy / 豆包工作 / ZCode / Qoder CN / LobsterAI / DuMate 条目合回 clients.py",
    )
    add(has("src/openmymemo/web.py", "X-OpenMyMemo-Lang"), "面板语言与归档删除等后端改动", "保留 web.py 的 ShareMyMemo 改动")
    add((root / "NOTICE").is_file() and has("README.md", "MyMemoAI/openmymemo"), "上游署名与 NOTICE", "恢复 NOTICE 与 README 上游归属说明")
    add((root / ".upstream-base.json").is_file(), "上游同步基线记录", "恢复 .upstream-base.json")
    return checks


def run_verify() -> bool:
    print("检查 ShareMyMemo 定制项 …")
    checks = verify_fork()
    failed = 0
    for ok, name, fix in checks:
        if ok:
            print(f"  [OK]   {name}")
        else:
            failed += 1
            print(f"  [FAIL] {name} —— {fix}")
    if failed:
        print(f"定制项检查未通过：{failed}/{len(checks)} 项缺失，请先按提示补齐。")
        return False
    print(f"定制项检查全部通过（{len(checks)} 项）。")
    return True


def cmd_verify(args: argparse.Namespace) -> int:
    return 0 if run_verify() else 1


def cmd_check(args: argparse.Namespace) -> int:
    payload = check_payload(args.remote)
    if args.json:
        print(json.dumps(payload, ensure_ascii=False, indent=2))
        return 0
    base = payload["base"]
    print(f"当前同步基线：上游 {base.get('tag', '?')}（版本 {payload['base_version']}，commit {str(base.get('commit', ''))[:8]}）")
    if not payload.get("latest_tag"):
        print("上游没有找到符合 vX.Y.Z 格式的版本标签。")
        return 0
    print(f"上游最新版本：{payload['latest_tag']}（commit {str(payload['latest_commit'])[:8]}）")
    if payload["update_available"]:
        print("\n发现上游新版本！建议先看上游更新说明，再执行：")
        print(f"  python scripts/sync_upstream.py start {payload['latest_tag']}")
        print(f"上游 Release：https://github.com/MyMemoAI/openmymemo/releases/tag/{payload['latest_tag']}")
    else:
        print("已与上游同步，没有更新的正式版本。")
    return 0


def cmd_status(args: argparse.Namespace) -> int:
    base = load_base()
    print(f"分支：{git_out('branch', '--show-current') or '(detached)'}")
    print(f"基线：{base.get('tag', '?')} / 版本 {base.get('version', '?')} / commit {str(base.get('commit', ''))[:8]}")
    merge_head = git_dir() / "MERGE_HEAD"
    print(f"合并进行中：{'是' if merge_head.exists() else '否'}")
    conflicts = unmerged_files()
    if conflicts:
        print(f"未解决冲突：{len(conflicts)} 个")
        for path in conflicts:
            print(f"  - {path} [{categorize(path)}]")
    return 0


def cmd_start(args: argparse.Namespace) -> int:
    if git_out("status", "--porcelain"):
        print("工作区不干净：请先提交、暂存或清理改动，再同步上游。")
        return 2
    payload = check_payload(args.remote)
    latest_tag = payload.get("latest_tag")
    tag = args.tag or latest_tag
    if not tag:
        print("没有找到可同步的上游版本标签。")
        return 2
    version = parse_version(str(tag))
    if not version:
        print(f"标签 {tag!r} 不是 vX.Y.Z 格式。")
        return 2
    if not args.tag and not payload["update_available"]:
        print("已与上游同步，无需合并。")
        return 0

    branch = f"sync/upstream-{tag}"
    if git("rev-parse", "--verify", "--quiet", f"refs/heads/{branch}", check=False).returncode == 0:
        print(f"分支 {branch} 已存在，请先删除它或切换过去继续处理。")
        return 2

    print(f"从 main 创建分支 {branch}，并获取上游 {tag} …")
    git("switch", "-c", branch, "main")
    local_ref = f"refs/upstream-tags/{tag}"
    fetch = git(
        "fetch", "--no-tags", args.remote, f"+refs/tags/{tag}:{local_ref}", check=False
    )
    if fetch.returncode != 0:
        detail = (fetch.stderr or fetch.stdout).strip()
        print(f"获取上游标签 {tag} 失败：\n{detail}")
        return 2
    commit = git_out("rev-parse", f"{local_ref}^{{commit}}")
    state = {"tag": tag, "version": ".".join(map(str, version)), "commit": commit, "branch": branch}
    (git_dir() / STATE_FILE_NAME).write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")

    merge = git("merge", "--no-ff", "--no-commit", local_ref, check=False)
    if merge.returncode == 0:
        stat = git_out("diff", "--cached", "--stat")
        print(f"合并成功，没有冲突。\n{stat}\n")
        print("下一步：检查改动并运行 python scripts/sync_upstream.py finish（会跑测试并提交）。")
        return 0

    conflicts = unmerged_files()
    if conflicts:
        print_conflicts(conflicts)
        return 1
    detail = (merge.stderr or merge.stdout).strip()
    print(f"合并失败：\n{detail}")
    return 2


def cmd_abort(args: argparse.Namespace) -> int:
    if (git_dir() / "MERGE_HEAD").exists():
        git("merge", "--abort")
    branch = git_out("branch", "--show-current")
    if branch.startswith("sync/upstream-"):
        git("switch", "main")
        git("branch", "-D", branch)
        print(f"已中止合并并删除临时分支 {branch}。")
    else:
        print("当前没有进行中的同步合并。")
    (git_dir() / STATE_FILE_NAME).unlink(missing_ok=True)
    return 0


def run_checks() -> bool:
    ok = True
    print("运行校验 …")
    if subprocess.run([sys.executable, "-c", "import pytest"], cwd=ROOT, capture_output=True).returncode == 0:
        print("· pytest")
        result = subprocess.run([sys.executable, "-m", "pytest", "-q"], cwd=ROOT)
        ok = ok and result.returncode == 0
    else:
        print("· 跳过 pytest（当前 Python 没装 pytest，可用 uv run --frozen pytest 手动跑）")

    node = shutil.which("node")
    web = ROOT / "web"
    tsc = web / "node_modules" / "vue-tsc" / "bin" / "vue-tsc.js"
    vitest = web / "node_modules" / "vitest" / "vitest.mjs"
    if node and tsc.exists():
        print("· vue-tsc")
        result = subprocess.run([node, str(tsc), "--noEmit"], cwd=web)
        ok = ok and result.returncode == 0
    if node and vitest.exists():
        print("· vitest")
        result = subprocess.run(
            [node, str(vitest), "run", "--exclude", "src/App.test.ts"], cwd=web
        )
        ok = ok and result.returncode == 0
    if not node:
        print("· 跳过前端测试（找不到 node）")
    return ok


def cmd_finish(args: argparse.Namespace) -> int:
    conflicts = unmerged_files()
    if conflicts:
        print("还有未解决的冲突：")
        for path in conflicts:
            print(f"  - {path}")
        return 1
    state_file = git_dir() / STATE_FILE_NAME
    if not state_file.exists():
        print("找不到同步状态（先运行 python scripts/sync_upstream.py start <tag>）。")
        return 2
    state = json.loads(state_file.read_text(encoding="utf-8"))
    in_merge = (git_dir() / "MERGE_HEAD").exists()
    if not in_merge and not git_out("diff", "--cached", "--name-only"):
        print("没有待提交的合并内容。")
        return 0
    if not args.skip_tests and not run_checks():
        print("\n校验没有通过：修好后再运行 finish，或确认是本地环境问题后用 --skip-tests。")
        return 1
    if not args.skip_verify and not run_verify():
        return 1

    base = load_base()
    base.update({
        "remote": base.get("remote", "upstream"),
        "tag": state["tag"],
        "local_tag": f"upstream-{state['tag']}",
        "version": state["version"],
        "commit": state["commit"],
    })
    save_base(base)
    git("add", ".upstream-base.json")
    message = f"chore: sync upstream OpenMyMemo {state['tag']}"
    git("commit", "-m", message)
    state_file.unlink(missing_ok=True)
    print(f"\n已提交同步合并：{message}")
    print("下一步：git push -u origin HEAD，等 CI 全绿后合并到 main 并重建 Release。")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="检查并合并上游 OpenMyMemo 新版本")
    parser.add_argument("--remote", default="upstream", help="上游 remote 名称（默认 upstream）")
    sub = parser.add_subparsers(dest="command", required=True)

    check = sub.add_parser("check", help="检查上游是否有新版本")
    check.add_argument("--remote", default="upstream")
    check.add_argument("--json", action="store_true")
    check.set_defaults(func=cmd_check)

    status = sub.add_parser("status", help="查看当前基线与合并状态")
    status.set_defaults(func=cmd_status)

    verify = sub.add_parser("verify", help="检查 ShareMyMemo 定制项在合并后是否完整")
    verify.set_defaults(func=cmd_verify)

    start = sub.add_parser("start", help="创建同步分支并尝试合并上游标签")
    start.add_argument("tag", nargs="?", help="上游标签，默认最新正式版")
    start.add_argument("--remote", default="upstream")
    start.add_argument("--tag", dest="tag_option", help=argparse.SUPPRESS)
    start.set_defaults(func=cmd_start)

    finish = sub.add_parser("finish", help="校验、更新基线并提交同步合并")
    finish.add_argument("--skip-tests", action="store_true")
    finish.add_argument("--skip-verify", action="store_true")
    finish.set_defaults(func=cmd_finish)

    abort = sub.add_parser("abort", help="中止进行中的合并")
    abort.set_defaults(func=cmd_abort)
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    if args.command == "start" and getattr(args, "tag_option", None):
        args.tag = args.tag_option
    return int(args.func(args))


if __name__ == "__main__":
    raise SystemExit(main())
