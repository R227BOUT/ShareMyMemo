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

`finish` 会做五件事：

1. 确认没有未解决的冲突；
2. 跑 Python `pytest`、前端 `vue-tsc` 和 `vitest`（本地缺少对应工具时会跳过并提示，也可以加 `--skip-tests`）；
3. 运行定制项体检（`verify`），确认 ShareMyMemo 的品牌、中文、国产客户端、安装器钩子、发布脚本等没有被上游覆盖掉；
4. 把 `.upstream-base.json` 更新为新的上游版本和 commit；
5. 生成一个合并提交 `chore: sync upstream OpenMyMemo vX.Y.Z`。

也可以单独运行体检：

```bash
python scripts/sync_upstream.py verify
```

它会逐项检查 ShareMyMemo 相对上游的定制是否还在，缺哪项就给出该恢复哪个文件。

> 这是**纯本地的手动工具**：不做定时检查、不自动开 issue、不随安装包分发。要不要升级上游版本由维护者自己运行 `check` 决定；软件分发给普通用户后也不需要任何「跟踪上游」的机制。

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

## 定制改动怎么和上游隔离

为了少冲突，ShareMyMemo 尽量把定制放进独立文件，让上游的基础文件保持原样或只留很小的补丁：

| 定制内容 | 存放位置 | 与上游的关系 |
|---|---|---|
| 界面样式覆盖（暗色配色、滚动条、按钮动效、弹窗动画） | `web/src/smm.css`（`main.ts` 里多一行 import） | `web/src/style.css` **保持上游原样**，上游改样式不会和我们冲突 |
| 语言状态、品牌词覆盖、中文主题映射 | `web/src/smm.ts` | `web/src/i18n.ts` 只留「加一个 import + 改 `t()`/日期/名称几个小函数 + 底部 re-export」的薄补丁；上游在 `i18n.ts` 里新增英文 key 会自动生效 |
| 中文文案 / 新增英文 key / 主题名映射 | `web/src/locales/zh-CN.ts`、`en-extra.ts`、`topics.ts` | 都是独立文件，上游不会碰；上游新增 key 若还没翻译，中文界面先回退显示英文 |
| 场景话术、国产客户端筛选、品牌图标、安装器钩子 | `PlaybookView.vue`、`locales/playbook.ts`、`desktop/src-tauri/windows/hooks.nsh`、`icons/*` 等 | 基本都是新增文件；对上游文件的改动只有必要的挂载/路由/配置几行 |
| 后端中英文案、国产客户端、发布脚本 | `src/openmymemo/i18n.py`、`clients.py`、`.github/workflows/release.yml` 等 | 保持小范围集中修改；合并时按上面的冲突分组逐类保留 |

这样上游以后更新时：改 `style.css`、`i18n.ts` 里的英文文案、新增页面或修复通用 bug，大部分会自动合并；只有我们确实动过的组件/后端函数才需要人工按分组清单处理，处理完再跑 `verify` 就能确认没有漏掉定制项。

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
