# 同步上游 OpenMyMemo 更新

ShareMyMemo 基于上游 [`MyMemoAI/openmymemo`](https://github.com/MyMemoAI/openmymemo)（Apache-2.0）。上游发布新版本时，用仓库里的同步脚本可以一键检查、建分支、合并、跑测试并更新基线，不需要手工对着几十个冲突文件发愁。

## 一键流程

```bash
# 1. 看看上游有没有新版本（只读，不会改本地文件）
python scripts/sync_upstream.py check

# 2. 创建同步分支并尝试合并指定上游标签（不带标签则用最新正式版）
python scripts/sync_upstream.py start v0.6.0

# 3. 如果有冲突：按脚本给出的分类清单逐个解决后 git add，再运行 finish
#    如果没有冲突：直接运行 finish
python scripts/sync_upstream.py finish

# 4. 推送分支、提 PR / 合并到 main
git push -u origin HEAD
```

`finish` 会做四件事：

1. 确认没有未解决的冲突；
2. 跑 Python `pytest`、前端 `vue-tsc` 和 `vitest`（本地缺少对应工具时会跳过并提示，也可以加 `--skip-tests`）；
3. 把 `.upstream-base.json` 更新为新的上游版本和 commit；
4. 生成一个合并提交 `chore: sync upstream OpenMyMemo vX.Y.Z`。

想放弃本次同步：

```bash
python scripts/sync_upstream.py abort
```

它会中止合并、切回 `main` 并删除临时的 `sync/upstream-*` 分支。

## 冲突怎么分类

脚本会把冲突文件按 ShareMyMemo 的改动类型分组，并给出每组该保留什么：

| 分类 | 涉及文件（举例） | 处理原则 |
|---|---|---|
| `ui` 品牌与界面 | `web/src/locales/*`、`web/src/App.vue`、`web/src/style.css`、`web/src/components/*`、`web/src/views/*` | 保留 ShareMyMemo 图标/名称、中文文案、`SHOW_UPSTREAM_CLOUD = false`、主题与交互优化；把上游新增文案补进 `en.ts`、`zh-CN.ts`、`topics.ts`、`playbook.ts` |
| `desktop` 桌面壳/安装器 | `desktop/src-tauri/tauri*.json`、`desktop/src-tauri/src/*`、`desktop/src-tauri/windows/hooks.nsh`、`desktop/splash/*` | 保留 `io.github.r227bout.sharemymemo`、ShareMyMemo 图标、Windows 中文语言包、快捷方式图标刷新钩子与离线安装分支；核对上游新增的 Tauri 配置字段 |
| `release` 发布脚本 | `.github/workflows/release.yml`、`scripts/update_manifest.py`、`pyproject.toml` | 保留「只发 3 个标准安装包」的 Release 配置（不要恢复 `mac-offline` / `windows-offline`）、`SHA256SUMS.txt` / `latest.json` 白名单与 ShareMyMemo 更新源 |
| `core` 后端 | `src/openmymemo/*.py` | 保留 `i18n.py`、`clients.py` 国产客户端、`web.py` 面板语言与归档记忆删除等改动；先合并上游逻辑，再补回这些修改 |
| `docs` 文档 | `README.md`、`CHANGELOG.md`、`NOTICE`、`docs/*` | 保留 ShareMyMemo 说明、实测数据与上游归属；把上游新版本说明合入 `CHANGELOG.md` 顶部 |
| `upstream` 上游新增/未定制文件 | 其他文件 | 通常可以直接取上游版本：`git checkout --theirs <file>`，然后跑测试确认 |

## 自动提醒

`.github/workflows/upstream-check.yml` 每周一自动运行（也可以手动触发）：发现上游有更新的正式版标签时，会在仓库 Issues 里创建或更新一条「上游 OpenMyMemo 有新版本 vX.Y.Z」的提醒，附带上游 Release 链接和上面的同步清单。

## 发新版本前的版本号

同步上游大版本后，如果准备发新的 ShareMyMemo Release，需要把版本号统一改到以下文件（`tests/test_packaging.py` 会检查一致性）：

- `pyproject.toml`、`src/openmymemo/__init__.py`
- `desktop/package.json`、`desktop/src-tauri/tauri.conf.json`、`desktop/src-tauri/Cargo.toml`
- `web/package.json`
- `plugin.json`、`.claude-plugin/plugin.json`、`gemini-extension.json`、`server.json`、`integrations/claude-desktop/manifest.json`

改完后提交并推送一个 `vX.Y.Z` 标签，`.github/workflows/release.yml` 会构建并发布新的标准安装包。

## 手动兜底

不想用脚本时，等价的手工步骤是：

```bash
git fetch upstream --no-tags '+refs/tags/v0.6.0:refs/upstream-tags/v0.6.0'
git switch -c sync/upstream-v0.6.0 main
git merge --no-ff --no-commit refs/upstream-tags/v0.6.0
# 解决冲突、测试、更新 .upstream-base.json
git commit -m "chore: sync upstream OpenMyMemo v0.6.0"
```
