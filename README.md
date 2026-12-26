# ShareMyMemo

> 面向国内用户的多 AI 本地共享记忆库：中英双语界面、国内网络加速、原生适配 WorkBuddy / 豆包工作 / ZCode / Qoder 等国产 AI 客户端。
> A local-first shared AI memory folder for multiple AI apps — built for China networks, domestic MCP clients, and a native Chinese/English interface.

<!-- mcp-name: io.github.MyMemoAI/openmymemo -->
<!-- ShareMyMemo is an Apache-2.0 fork/community edition of MyMemoAI/openmymemo. The mcp-name marker above and the Python package name `openmymemo` are kept unchanged for format/protocol compatibility; ShareMyMemo is not an official MyMemoAI release. -->

> v0.5.2. Based on [OpenMyMemo](https://github.com/MyMemoAI/openmymemo) `v0.5.1`. Changelog: [CHANGELOG.md](https://github.com/R227BOUT/ShareMyMemo/blob/main/CHANGELOG.md). Folder format: [docs/MEMORY_FORMAT.md](https://github.com/R227BOUT/ShareMyMemo/blob/main/docs/MEMORY_FORMAT.md). Upstream changelog: [upstream CHANGELOG](https://github.com/MyMemoAI/openmymemo/blob/main/CHANGELOG.md).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/R227BOUT/ShareMyMemo/main/docs/images/panel-memories-dark.png">
  <img alt="ShareMyMemo panel: memories grouped by topic, with review and undo for AI changes" src="https://raw.githubusercontent.com/R227BOUT/ShareMyMemo/main/docs/images/panel-memories-light.png">
</picture>

## 与上游的关系与当前状态（Upstream & Status）

- **当前阶段：Phase 1（0.5.2 首个内测版）**。ShareMyMemo 正在将国内汉化补丁版验证过的能力升级为源码原生实现，并已完成如下核心改造：原生中英双语切换（界面 + 后端提示 + 默认分组显示名映射）、国内 PyPI / Python 镜像加速（设置页可关）、WorkBuddy / 豆包工作 / ZCode / Qoder / LobsterAI / DuMate 等国产客户端默认卡片、「场景话术 / Playbook」页（内置 4 大类场景可复制提示词），以及手型光标、不乱弹浏览器、归档彻底删除等交互修复。**正式安装包请从本仓库的 [Releases](https://github.com/R227BOUT/ShareMyMemo/releases) 获取 `v0.5.2` 及以上版本**（ShareMyMemo 0.5.2 是首个内测版，请勿把上游安装包当作 ShareMyMemo 使用）。
- **上游来源（Attribution）**：本项目基于原作者 **Leo / MyMemo** 的开源项目 [https://github.com/MyMemoAI/openmymemo](https://github.com/MyMemoAI/openmymemo) 二次开发，基线版本 **v0.5.1**（commit `ba82be39c4dda60faf3d2ee95f17b1474776c3fd`），遵循 **Apache License 2.0**（见根目录 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)）。
- **非官方声明（Non-affiliation）**：ShareMyMemo 是独立维护的社区版本，与 MyMemoAI 官方无隶属或背书关系。所有核心记忆读写与检索均在本机完成。
- **记忆目录兼容**：默认记忆文件夹仍为 `~/OpenMyMemo`（Windows 为 `C://Users//<用户名>//OpenMyMemo`），纯文本 Markdown 格式与上游完全一致，因此你在上游版积累的现有记忆可直接沿用、也可与兼容工具共享。

- **macOS 首次打开说明**：ShareMyMemo 为 Apple Silicon（`arm64`）与 Intel（`x86_64`）分别原生构建，当前版本采用 ad hoc 签名（未做 Apple 公证）。首次打开如被 Gatekeeper 拦截，请在 **系统设置 → 隐私与安全性 → 安全性** 中点击 **仍要打开**（或按住 Control 点应用图标选「打开」）放行一次即可。 macOS 上的自动化测试、双架构编译校验与后端真实启动冒烟测试均在 GitHub 原生 macOS runner 上执行；实体 Mac 的桌面交互与客户端连接反馈欢迎提交 Issue。

> 说明：以下英文正文主体保留自上游 v0.5.1 README，供产品设计、记忆格式、权限与安全机制参考；其中的下载链接在首个 ShareMyMemo Release 发布后会替换为本仓库地址与中文上手教程。

---

## 国内适配说明（ShareMyMemo 新增）

### 默认接入的国产 AI 客户端

打开面板 **连接 / Connectors** 页，默认就能看到「国内常用 / Popular in China」筛选标签，国产卡片排在前面；点 **一键连接** 即可写入配置（或按卡片提示一键安装/复制配置），无需手改 JSON。

| 客户端 | 默认接入方式 | 说明 |
| --- | --- | --- |
| WorkBuddy / WorkBuddy.AI | 本地 MCP 配置文件（一键写入） | 与上游同一记忆库，连接后点「信任」 |
| 豆包工作（豆包） | HTTP MCP 连接器（写入当前面板实际端口） | 端口不是写死的 8787，面板动态端口会真实写入 |
| ZCode（智谱） | 写入 `~/.zcode/cli/config.json` 的 `mcp.servers` | 上游无官方插件时的原生配置接入 |
| Qoder（国际版） | 官方 DeepLink 一键安装 + 手动片段兜底 | 深链失败时卡片内可直接复制 JSON |
| Qoder CN（国内版） | 配置文件 / 手动片段（待真机实测标记已如实展示） | 国内版路径与 DeepLink 以 Phase 2 真机实测为准 |
| LobsterAI（网易有道） | 手动添加指引（含完整 JSON 片段与端口） | Phase 2 会做 UI 实测精修 |
| DuMate（百度） | 手动添加指引（含 JSON 片段） | 沙箱能否访问 127.0.0.1 以 Phase 2 实测为准 |
| Cherry Studio / Trae / Qwen Code | 上游已支持一键接入，本次提前并标「国内常用」 | 国内用户常用，已归入国内筛选 |

### 网络与安装包

- **国内镜像默认开启**：首次安装/更新 Python 环境时默认走阿里云 PyPI 镜像与 npmmirror 的 Python 运行时镜像；若你已设置 `UV_DEFAULT_INDEX` / `UV_PYTHON_INSTALL_MIRROR` 环境变量，以你的环境变量为准。开关位置：**设置 → 常规 → 从国内镜像下载（China mirrors）**。
- **Release 只提供轻量标准安装包**：每次正式 Release 只发布 3 个标准安装包（体积小，首次启动时联网经国内镜像安装一次 Python 运行环境；装好后日常使用记忆、面板与本地 MCP 服务均在本机运行，不依赖云端）：
  - Windows：`ShareMyMemo-<version>-x64-setup.exe`（安装版）、`ShareMyMemo-<version>-x64-portable.zip`（便携版，解压即用，数据放在同目录 `data\`）
  - macOS：`ShareMyMemo-<version>-arm64.dmg`（Apple 芯片）、`ShareMyMemo-<version>-x86_64.dmg`（Intel 芯片）
  - 安装包大小约 14–22 MB；自动更新只针对标准包（`latest.json`），所有安装包都列入 Release 的 `SHA256SUMS.txt` 供核对。
  - 源码保留了离线安装能力（`scripts/stage_offline.py` 与桌面端离线分支代码），仅供有内网/断网需求的团队自行构建内嵌 Python 环境的定制包；官方 `release.yml` 不再构建和发布离线安装包。
- **场景话术（Playbook）页**：左栏新增「场景话术 / Playbook」，内置交接班、记忆找回、写文档、纠错与排查等场景的可直接复制提示词，以及一份可粘贴进各 AI「自定义指令」的规矩模板；中英双语随界面语言切换。

## Why I built this

My OpenAI account was banned on October 2, 2026, with no warning and no specific explanation. I had used ChatGPT since it launched in late 2022, and its year-end recap put me in the top 1% of users. I appealed and never got a reply. Nearly four years of conversations, and everything ChatGPT had learned about me, went with the account.

I had thought of that memory as mine. It wasn't. It lived on OpenAI's servers, in an account they could close at any time, and when they did, the memory went with it, with no one to ask for it back.

OpenMyMemo is what I wish I'd had: my AI memory as a folder on my own computer. Any model can read it, I can see and undo every change a model makes, and no single company can take it away.

— Leo

## Get started

There are two ways in. Both use the same memory folder, the same panel and the same core, so you can switch or use both.

### The Mac app

For everyone: no terminal, no config files, no Python to install.

1. Download the disk image for your Mac from the [ShareMyMemo releases](https://github.com/R227BOUT/ShareMyMemo/releases) page : `ShareMyMemo-<version>-arm64.dmg` for Apple silicon (M1 and later) or `ShareMyMemo-<version>-x86_64.dmg` for an Intel Mac, macOS 12 or later. (Apple menu → About This Mac shows which: "Chip: Apple …" or "Processor: … Intel …".)
2. Open it and drag ShareMyMemo to Applications. (Opened straight from the disk image, it offers to move itself there.)
3. Open ShareMyMemo from Applications. Upstream release builds are signed and notarized; **ShareMyMemo builds are currently signed ad hoc** (no paid Apple Developer ID), so the first time you open one: on macOS 15 and later, try to open it, then go to System Settings → Privacy & Security and click **Open Anyway**; on earlier versions, right-click the app and choose **Open**.
4. The first start sets up Python and the libraries ShareMyMemo runs on in `~/Library/Application Support/io.github.r227bout.sharemymemo/`, downloading them through the China mirrors by default. It needs a network connection this one time; after that the app starts in a couple of seconds and day-to-day memory use runs locally.
5. A short guide connects the AI apps on your Mac with one click each and brings over the memory ChatGPT, Claude or Gemini already have. Your memories live in `~/OpenMyMemo`.

The app shows the panel in its own window and puts the number of changes to review in the menu bar. It notifies you when an AI app changes something. It can also send yesterday's brief at a time you choose, a reminder when changes have waited more than 3 days, and a note when there's a new safety issue, such as a password in a memory. Each kind has its own switch in Settings → General, and notifications carry counts and app names, never what a memory says. It looks for a new version once a day and asks before installing it (Settings → General turns that off; "Check for Updates…" in the ShareMyMemo menu checks at once). An update replaces the app and restarts it; your memory folder isn't touched. Versions up to 0.2.9 can't update themselves: download the new disk image once more and drag it to Applications.

The app also installs an `openmymemo` command, which the AI apps it connects run (Settings → Advanced shows where). It is the full command line below, so you can use it in Terminal too.

### The Windows app (preview)

The same app for Windows 10 and 11 (64-bit, x64).

1. Download `ShareMyMemo-<version>-x64-setup.exe` (standard installer; downloads the Python environment from China mirrors on first start) from the [ShareMyMemo releases](https://github.com/R227BOUT/ShareMyMemo/releases) page and run it. Prefer no install? Grab `ShareMyMemo-<version>-x64-portable.zip` instead: unzip it anywhere and run `openmymemo-desktop.exe`; the `portable.flag` file keeps Python, environments, cache, logs and settings in the `data\` folder beside the app, so the whole folder can be moved or carried on a USB drive (the first start still downloads the Python environment once). The installer speaks Simplified Chinese and English, lets you pick any install folder on the **Choose Install Location** page (default `%LOCALAPPDATA%\ShareMyMemo`), and installs for your user only without asking for an administrator. Silent install with a custom folder is also supported: `ShareMyMemo-<version>-x64-setup.exe /S /D=D:\Apps\ShareMyMemo` (`/D=` must be the last argument). It isn't signed yet, so Windows SmartScreen may say it protected your PC: click **More info**, then **Run anyway**. Desktop and Start menu shortcuts use the bundled ShareMyMemo icon; the installer also refreshes Explorer's icon cache so upgrading from an older build doesn't leave the old icon behind.
2. The first start sets up Python and the libraries ShareMyMemo runs on into `%LOCALAPPDATA%\io.github.r227bout.sharemymemo\` (via China mirrors by default, so a network connection is needed this once). A progress page shows each stage (checking the runtime → downloading Python and dependencies → starting the local service) with a progress bar and elapsed time, so the first start never looks frozen. After that the app starts in a couple of seconds and day-to-day memory use runs locally.
3. The same guide connects your AI apps and brings over the memory other assistants have. Your memories live in `%USERPROFILE%\OpenMyMemo`.

The app keeps running in the notification area when you close its window; quit it from there. Its `openmymemo` command is `%LOCALAPPDATA%\io.github.r227bout.sharemymemo\bin\openmymemo.exe`. It updates itself like the Mac app, asking first; to remove it, use Settings → Apps. Your memory folder isn't touched either way.

### The command line

For developers, and anyone who prefers a terminal. Nothing is fenced in: everything the app does is a command, and the folder format ([docs/MEMORY_FORMAT.md](https://github.com/MyMemoAI/openmymemo/blob/main/docs/MEMORY_FORMAT.md)) is the interface. Requires [uv](https://docs.astral.sh/uv/). **Note for ShareMyMemo users:** ShareMyMemo does not publish to PyPI (to avoid occupying MyMemoAI's namespace); `uv tool install openmymemo` below installs the upstream English package from PyPI. To install ShareMyMemo's command line with this fork's bilingual panel and China mirrors, use:

```bash
uv tool install git+https://github.com/R227BOUT/ShareMyMemo.git
```

Upstream's PyPI commands (kept for reference):

```bash
uv tool install openmymemo                   # from PyPI; `uv tool upgrade openmymemo` updates it
```

`uvx openmymemo …` runs it without installing; the AI apps it connects then start it with `uvx openmymemo` too. For the latest code, install from a clone instead: `uv tool install ./openmymemo`.

```bash
openmymemo init                              # create ~/OpenMyMemo with 14 default topics
openmymemo apps                              # the AI apps on this computer, and which are connected
openmymemo connect cursor                    # connect one: claude-desktop, claude-code, codex, cursor, vscode, …
openmymemo disconnect cursor                 # remove its OpenMyMemo entry and revoke its access
openmymemo import chatgpt                    # paste ChatGPT's "Manage memories" page; it lands in "From ChatGPT"
openmymemo import auto ~/.claude/CLAUDE.md   # another app's memory file: CLAUDE.md, AGENTS.md, GEMINI.md, rules, memory.md
openmymemo import auto ~/.claude/CLAUDE.md --document  # or keep it whole, as one document
openmymemo sort                              # file imported memories into topics, one suggestion at a time
openmymemo serve                             # open the panel at http://127.0.0.1:8787
openmymemo status                            # the Memory safety score and the three things that cost the most
openmymemo brief                             # what happened in your memory yesterday (--date for another day)
openmymemo review                            # what AI changed since you last looked: keep, edit or undo
```

`connect` edits only the app's own MCP config (keeping a backup) or runs the app's own `mcp add` command, and tells you to restart the app; where it can't do that safely it prints the config to paste. More: `doctor` (checks the setup and says what to fix when an app doesn't see your memory; it prints no memories), `status`, `approval on|off` (on: every AI change waits for you), `context --connector <id>` (what an AI actually receives), `export --format claude|chatgpt|markdown|json`, `search`, `add`, `connector add|list|config|rotate|remove` (configs by hand), `setup codex` (load your memory at the start of every Codex session). Use `--vault` or `OPENMYMEMO_HOME` to put the folder elsewhere.

#### Plugins

**Install as many as you like: they all share one memory.** Every plugin uses the same `~/OpenMyMemo` folder by default (created on first use), so something you tell Claude, Codex knows in its next session, and the other way round. Each plugin loads your memory into new sessions where the app supports it — starting with a one-line summary of what AI changed since you last looked — and serves the panel at `http://127.0.0.1:8787` while the app is running. They need [uv](https://docs.astral.sh/uv/) except where noted.

| App | Install |
| --- | --- |
| **Claude Desktop** | Download `openmymemo-<version>.mcpb` from the [latest release](https://github.com/MyMemoAI/openmymemo/releases/latest) (or build it with `uv run python scripts/build_mcpb.py`), then double-click it (or Settings → Extensions). Nothing to fill in: leave the memory folder empty to use `~/OpenMyMemo`. Then quit Claude Desktop and open it again. Claude Desktop installs Python and the dependencies itself; no uv needed. |
| **Claude Code** | `/plugin marketplace add MyMemoAI/openmymemo`, then `/plugin install openmymemo@openmymemo`, then restart Claude Code. Adds `/openmymemo:memory` and `/openmymemo:remember`. |
| **Codex** | Three steps, see [Codex](#codex) below. |
| **Gemini CLI** | `gemini extensions install https://github.com/MyMemoAI/openmymemo`, then restart Gemini CLI. It uses `~/OpenMyMemo`; for another folder, use `openmymemo connect gemini-cli` instead. |
| **Cursor** | Panel → Connectors → **Connect**, or `openmymemo connect cursor`. |
| **VS Code** | Panel → Connectors → **Connect**, or `openmymemo connect vscode`. |

**After installing, quit the app completely and open it again** so it loads OpenMyMemo. The first launch downloads Python and the dependencies (about 5 seconds on a fast connection; Codex gives MCP servers 10). If an app then says the OpenMyMemo server failed to start, restart it once more.

**Then open the panel at [http://127.0.0.1:8787](http://127.0.0.1:8787)** in your browser (the page pictured at the top); bookmark it. It's there whenever Claude Desktop, Claude Code, Codex or Gemini CLI is running. It has Home (the box to tell OpenMyMemo what's new, what's waiting for you and the Memory safety score), your memories, what AI changed (Changes), the exact text each app gets (What AI sees) and the connected apps (Connectors). Without a plugin, `openmymemo serve` starts it and opens the browser.

**What a plugin runs and changes.** Each plugin runs OpenMyMemo from its own folder with `uv run --frozen`, so the libraries are the exact versions in `uv.lock`. They are downloaded once from PyPI, and Python too from python-build-standalone on GitHub if uv needs one. The Claude Code plugin adds:

- an MCP server with the tools listed under [Connecting AI apps by hand](#connecting-ai-apps-by-hand). It reads and writes your memory folder (`~/OpenMyMemo`, created on first use) and serves the panel on `127.0.0.1:8787`, which other devices can't reach;
- a session-start hook (`integrations/hooks/session-start.sh`) that adds the memory Claude Code may read to each new session (the text `openmymemo context --connector claude-code` prints) and the one-line summary of what AI changed. It adds nothing when OpenMyMemo isn't set up;
- a session-end hook (`integrations/hooks/session-end.sh`) that prints nothing and does nothing unless you turned on the Assistant's session reading and allowed it for Claude Code. Then a background process sends parts of the session to the model you chose ([OpenMyMemo Assistant](#openmymemo-assistant-optional));
- the `memory` and `remember` skills, and `codex-setup`, which only does something in Codex: it adds OpenMyMemo's session hook to `~/.codex/hooks.json` when you ask it to.

A plugin never changes an app's settings or permissions by itself. Another AI app's MCP settings change only when you select Connect for it in the panel or run `openmymemo connect`, and OpenMyMemo keeps a backup of the file first. Nothing else goes online unless you turn on one of the optional features in [Privacy Policy](#privacy-policy).

##### Codex

You need [uv](https://docs.astral.sh/uv/). Steps 2 and 3 are needed only once: Codex doesn't run hooks that plugins ship, so OpenMyMemo adds its own session-start hook.

1. **Install the plugin.** In a terminal:

   ```bash
   codex plugin marketplace add MyMemoAI/openmymemo
   codex plugin add openmymemo@openmymemo
   ```

   Then restart Codex: quit the ChatGPT desktop app and open it again, or start `codex` again in the terminal.

2. **Set up the hook.** Start a new Codex session and ask it to "set up OpenMyMemo". It adds a hook to `~/.codex/hooks.json` and leaves your other hooks alone. If you installed the CLI, `openmymemo setup codex` does the same.
3. **Trust the hook.** In the ChatGPT desktop app, open Settings → Coding → Hooks and trust "Loading your OpenMyMemo memory". Or open Codex in a terminal (`codex`), type `/hooks`, select SessionStart and trust it there. The app and the terminal share these settings, so trusting it in either place covers both.

From your next new session on, Codex starts with your memory. The plugin also adds the `memory`, `remember` and `codex-setup` skills.

#### Connecting AI apps by hand

- **Local process (recommended):** Claude Desktop, Claude Code, Cursor, Codex and other stdio MCP clients. `openmymemo connect <app>` writes the app's config for you (`openmymemo apps` lists them); for anything else, `openmymemo connector add <name>` prints a config with absolute paths to paste in. Give each app its own `--connector` so permissions and logs stay separate.
- **From the MCP Registry:** OpenMyMemo is listed in the official [MCP Registry](https://registry.modelcontextprotocol.io) as `io.github.MyMemoAI/openmymemo`, so MCP clients that browse it can install it from there (it runs with `uvx`).
- **Local HTTP:** `openmymemo connector add <name> --http` creates a token (shown once) for use with `openmymemo serve` at `http://127.0.0.1:8787/mcp`.
- **ChatGPT and claude.ai on the web, through OpenMyMemo Cloud (optional):** they can only reach MCP servers on the public internet, so they can't start OpenMyMemo on your computer the way the apps above do. With MyMemo Pro, Ultra or Lifetime, OpenMyMemo Cloud relays their calls to OpenMyMemo on your computer: sign in from the panel (Connectors → On the web → OpenMyMemo Cloud) or with `openmymemo cloud link`, then add the URL it shows as a custom connector in claude.ai (Settings → Connectors) or in ChatGPT (with Developer Mode on). It is a relay, not hosting: your memory stays on your computer, the web apps reach it only while OpenMyMemo runs there, and MyMemo passes each call through without keeping your memory. If your MyMemo account also has MyMemo Memory on, the web apps use that instead of this computer; MyMemo Memory sync brings their changes into your folder. It does nothing until you sign in, and you can hide it in Settings. On the OpenAI side, Codex works without it, including the Codex built into the ChatGPT desktop app.

Tools AI apps see: `memory_context`, `memory_search`, `memory_get`, `memory_propose`, `memory_proposals`, plus the `recall` prompt.

## Works with

| App | Status |
| --- | --- |
| Claude Desktop (Chat, Cowork and Code) | ✅ Extension |
| Claude Code | ✅ Plugin |
| Codex (the CLI, and Codex in the ChatGPT desktop app) | ✅ Plugin |
| Gemini CLI | ✅ Extension |
| Cursor, VS Code, Zed, Cline, Kiro, LM Studio, opencode, GitHub Copilot CLI and other MCP apps | ✅ One click in the app, `openmymemo connect`, or a config to paste (`openmymemo apps` lists them all) |
| ChatGPT and claude.ai on the web | ✅ Through OpenMyMemo Cloud (optional; MyMemo Pro, Ultra or Lifetime): MyMemo relays their calls to OpenMyMemo on your computer, which has to be running. Your memory stays on your computer. If your MyMemo account has MyMemo Memory on, they use that instead, even while your computer is off. |
| ChatGPT chat in its desktop and mobile apps, Claude's mobile apps | Not tested with OpenMyMemo Cloud yet. You can always bring your ChatGPT memories over with `openmymemo import chatgpt`. |

## Principles

1. Local files are the only source of truth — Markdown with YAML frontmatter you can open in any editor and keep in iCloud, git or an Obsidian vault.
2. AI writes; you see everything and can undo. Additions land right away and show up in a digest. Changes to what you wrote yourself, and anything in a private topic, wait for you. One switch makes every change wait.
3. What you see is what it gets — the panel shows the exact text an AI receives, and who read what.
4. Zero dependencies — no database, Docker, account, API key or telemetry.
5. Open protocols and open conventions — standard MCP, Markdown + frontmatter (an [Open Knowledge Format](https://github.com/GoogleCloudPlatform/open-knowledge-format) bundle), Obsidian block ids, open import and export formats, no vendor lock-in.

## Home

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MyMemoAI/openmymemo/main/docs/images/panel-home-dark.png">
  <img alt="The panel's Home page: the Tell OpenMyMemo box, two changes waiting for a decision and four not looked at yet, and a Memory safety score of 79 with the two issues that cost the most and a fix for each" src="https://raw.githubusercontent.com/MyMemoAI/openmymemo/main/docs/images/panel-home-light.png">
</picture>

The panel opens on Home: what needs you, and how your memory is doing. Like the rest of OpenMyMemo, it is worked out on your computer by rules, and private topics only ever show as a count.

- **Tell OpenMyMemo.** Say what's new in your own words: "I moved to Berlin last month", "I don't drink coffee any more". Press Preview and you see every change before anything is saved. Untick or edit any change, then save the rest; they're saved as your own edits. With the [Assistant](#openmymemo-assistant-optional) on, it also updates or archives what you already have, and the box names where the text goes before you press Preview. Without it, what you type is kept as new memories, filed by rules.
- **Memory safety score**, 0 to 100, with a fix for each issue it finds, such as a password, key or card number in a memory outside a private topic, an app that can read your private topics, changes that have waited more than a week, or no backup in the last 30 days. "All checks" shows or dismisses every one. `openmymemo status` gives the same, and `--json` gives the details.
- **What's waiting:** changes that need your decision and AI changes you haven't looked at.
- **Today:** yesterday's brief. It shows what each AI app saved, who read your memory and which topics, and one older memory to check is still true, with Keep, Edit and Archive. `openmymemo brief` prints it.
- **Your memory at a glance** (growth over 30 days, groups, where memories came from), each connected app's use and access, and reads and changes over the last 7 days.

## OpenMyMemo Assistant (optional)

OpenMyMemo needs no model. If you want help with the work rules do badly, turn on the Assistant in Settings → Assistant (in a browser: at the bottom of the Connectors page), or from the terminal:

```bash
openmymemo assistant set --kind local --model llama3.2          # Ollama or another server on this computer
openmymemo assistant set --kind key --protocol anthropic --model claude-haiku-5-5 --key   # your own API key
openmymemo assistant signin                                      # MyMemo's hosted model (a MyMemo plan, below)
openmymemo assistant test                                        # one tiny request: which model, how fast
openmymemo assistant status | off
```

**MyMemo's hosted model** is the choice for no keys and no model to run: choose "MyMemo" in Settings → Assistant (or `openmymemo assistant signin`) and sign in with a MyMemo account. It runs Claude Haiku 5.5 through MyMemo's service, on the OpenMyMemo Assistant plan: $5 a month, which includes $5 of Claude Haiku 5.5 use a month. As a limited-time launch offer it includes double that, $10 a month, until MyMemo ends the offer. Settings → Assistant shows a meter of this month's use, and `openmymemo assistant plan` shows it as a bar (`[██████░░░░] 62%  $6.20 of $10.00 used this month`) and says while an offer is on. When the month's included use runs out, OpenMyMemo goes back to its rules until it resets. Nothing goes to MyMemo until you choose it and sign in; MyMemo and Anthropic process the text of each request to answer it, and MyMemo's service keeps none of that text ([PRIVACY.md](https://github.com/R227BOUT/ShareMyMemo/blob/main/PRIVACY.md#mymemos-hosted-model)).

With it on, imports are split into memories by the model (the preview flags any line it left out), and "Sort into topics" gets the model's suggestions. AI apps' searches and `openmymemo recall` get related words and translations added and the best matches put first. It also:

- **checks what AI apps propose** before it is filed: duplicates and contradictions that word overlap misses, a topic when the app gave none, and anything that looks like health, money or credentials goes to a private topic or waits for you. It gets 2 seconds (`openmymemo assistant set --check-budget 3` to change); if it takes longer or fails, the change is filed as without it, and the app is never held up.
- **reads chat exports and agent sessions** on the Import page's Chats tab or from the terminal, newest first, with the cost shown before it starts. Each suggestion comes with the words it came from, in the usual preview:

  ```bash
  openmymemo import chatgpt-export ~/Downloads/chatgpt-export.zip   # or the conversations.json inside it
  openmymemo import claude-export ~/Downloads/claude-export.zip
  openmymemo import claude-code-sessions                             # ~/.claude/projects, or one project or session file
  openmymemo import codex-sessions --max-calls 20                    # ~/.codex/sessions, the newest 20 parts
  ```
- **turns what you tell OpenMyMemo into changes** on Home: new memories, and updates or archives of the ones it replaces. Only memories that may be sent go with it, never private topics, and nothing is saved until you do.
- **saves what a Claude Code or Codex session taught** that the app didn't, when the session ends (off until you turn on "Reading sessions", then asked per app: `openmymemo assistant sessions --allow claude-code`). The plugin's session-end hook and the Codex hook from `openmymemo setup codex` run it; the transcript is read on your computer and never stored, and what it saves are the Assistant's proposals, each with your quoted words.

**Tidy up** (turn it on with `--feature tidy=on` or its switch in Settings → Assistant) looks through your memories and files one batch of changes: merging near-duplicates, replacing a memory a later one contradicts, adding review dates to time-bound memories, rewriting memories that are too long, and asking about memories that may be outdated (those only go if you say so). Changes to memories you wrote wait for you too; the rest apply and can be undone. The batch shows up as "Tidy-up, <date>: N changes" with Keep all / Undo all on the Changes page and in `openmymemo review`, and a suggestion you rejected or undid isn't made again. Private topics are never included.

```bash
openmymemo tidy --dry-run          # no calls: what would be sent, likely duplicates, estimated calls and tokens
openmymemo tidy [--topic work]     # run it ("Tidy up" on the Changes page does the same)
openmymemo tidy --schedule weekly  # off (the default), daily, weekly or monthly
```

One run makes at most 20 calls; on a large folder the next run continues where it stopped. A schedule runs on this computer while OpenMyMemo's panel is running (the Mac app, `openmymemo serve`, or an AI app's plugin); nothing runs when none of them is. Each feature has its own switch and a fallback to the rules. With a model on this computer or your own key you can set monthly limits on calls and tokens; with MyMemo's hosted model, the plan's monthly allowance is the limit. A model on this computer keeps everything on the computer; with your own key, the memories a feature uses go to that provider, never private topics. Every request is in the activity log, without its text.

### Search by meaning

Keyword search won't find "Prefers tea over coffee" for "What do I like to drink?". Turn on **Search by meaning on this computer** in Settings → Assistant, or:

```bash
openmymemo semantic status                      # the models: size, languages, license
openmymemo semantic on                          # downloads multilingual-e5-small (recommended), builds the index
openmymemo semantic on --model qwen3-embedding-0.6b   # best quality, larger download
openmymemo semantic off                         # deletes the model and the index
openmymemo recall "what do I like to drink?" --max-chars 1500   # ranked, ready for a prompt or a hook
```

It downloads an embedding model (and ONNX Runtime, the `openmymemo[semantic]` extra, if it isn't installed) into OpenMyMemo's settings folder on this computer, never into your memory folder, and checks each file's SHA-256. Memory text never leaves the computer. On an Intel Mac it needs macOS 13 or later, and uses ONNX Runtime 1.23, its last release for Intel Macs; on older ones, an embeddings model at the Assistant's endpoint (below) works instead. It works with or without the Assistant, and search uses it everywhere: AI apps' `memory_search`, `openmymemo search` and the panel. The index in `.openmymemo/index/` is a cache: it keeps itself out of git and can be deleted at any time. With the Assistant on a server on this computer or your own key, you can instead set an embeddings model at that endpoint (`openmymemo assistant set --embeddings-model nomic-embed-text`).

## What happens when an AI writes

![The Changes page: an AI's change to a memory you wrote and an addition to a private topic wait for you, with Accept, Edit and accept, and Reject](https://raw.githubusercontent.com/MyMemoAI/openmymemo/main/docs/images/panel-changes.png)

- **An addition applies right away.** It is marked as new until you look at it: on the panel's Changes page, in `openmymemo review`, or in the one-line summary at the start of your next Claude Code or Codex session.
- **A change to a memory you wrote, imported or approved yourself waits for you.** So does anything in a private topic (`health` and `finance` by default). AI never silently changes what you wrote.
- **Undo is one click** for as long as the change is the memory's latest version; after that, the memory's version history.
- **"Require my approval for AI changes"** makes every change wait. Each connected app can also be set to read-only, or trusted to write directly.
- **Decide right in the app.** When a change waits and the AI app can show a question (MCP elicitation), OpenMyMemo asks you there: Accept applies it (it shows up in your digest, where you can still undo it), Decline turns it down, Cancel leaves it waiting. Private topics are always decided in OpenMyMemo. Each app has a switch for it on the Connectors page.
- **A document is changed as a whole.** An app proposes a document's new text, and you see the change as a diff of its lines. It waits for you unless an app wrote the document last; a private document's changes always wait. Apps can't create or archive documents.

## The memory folder

```
~/OpenMyMemo/
├── memories/            # one file per topic: frontmatter, then one memory per line
│   ├── work.md          # - Engineering lead at Acme <!-- until: 2026-12 --> ^m7f3a
│   ├── from-chatgpt.md  # what you imported, in its original order, until you sort it
│   └── working-with-me.md  # a document (`type: document`): prose kept whole, as written
├── MEMORY.md            # generated: what an AI sees with the default scope
├── log.md               # generated: what changed, by whom, newest day first
├── connectors.yaml      # connected apps and their permissions (tokens stored as hashes)
└── .openmymemo/         # settings, metadata, history, activity, proposals — all plain text
```

Each topic file starts with YAML frontmatter (`type`, `title`, `description`, `group`, `private`). Edit `memories/*.md` in any editor: a new line is a new memory, a deleted line is archived, a line moved to another file changes topic. OpenMyMemo adds the `^id` and records the change in history on its next read.

A file with `type: document` is a document instead: a page of prose, such as how you like to work or a project's background, of up to 20,000 characters. Its text is one memory, `doc:<file name>`, and AI apps get it whole, before your other memories. Create and edit documents on the panel's Documents page, with `openmymemo doc`, or in any editor; an app's read access and the `private` switch work as for a topic. Other tools can read and write the folder by following [docs/MEMORY_FORMAT.md](https://github.com/MyMemoAI/openmymemo/blob/main/docs/MEMORY_FORMAT.md).

Upgrading from v0.1: open the folder once with v0.2. The files get their frontmatter, nothing else in them changes, and your approval setting is kept as it was.

## Security

The server listens on 127.0.0.1 only. The panel API checks `Host`, `Origin` and a header that cross-site pages can't add; `/mcp` requires a connector token. The `health` and `finance` topics are hidden from every AI by default, and AI changes to private topics always wait for you, whatever the approval switch or an app's write mode says.

Found a vulnerability? Please report it privately as described in [SECURITY.md](https://github.com/R227BOUT/ShareMyMemo/blob/main/SECURITY.md).

## Privacy Policy

Your memory stays on your computer: MyMemo doesn't receive it unless you turn on MyMemo Memory sync, and OpenMyMemo has no account, telemetry or analytics. AI apps you connect read the topics you allow (never `health` or `finance` unless you say so) and send what they read to their own model provider under their own policies. OpenMyMemo goes online only to download Python and its libraries when it is installed or first started, for the Mac and Windows apps' daily look for a new version (which sends nothing about you and can be turned off), and for OpenMyMemo Cloud, which does nothing until you sign in and link this computer; then the memories web apps read pass through the MyMemo service in transit. MyMemo Memory sync, a separate consent on a linked computer, keeps a copy of your memories in MyMemo (private topics only if you pick them) until you delete it. The optional OpenMyMemo Assistant sends memory text to the model you choose, and only when you turn it on: a model on your own computer keeps it there, and MyMemo's hosted model passes it through MyMemo to Anthropic's Claude models, with MyMemo keeping none of the text. Search by meaning on this computer downloads its model from Hugging Face when you turn it on, and sends nothing. The full policy, including what is stored where: [PRIVACY.md](https://github.com/R227BOUT/ShareMyMemo/blob/main/PRIVACY.md).

## Development

```bash
uv sync                                # Python dependencies
uv run pytest                          # tests
uv run ruff check src tests scripts
uv run python scripts/demo_vault.py /tmp/omm-demo && uv run openmymemo --vault /tmp/omm-demo serve
cd web && pnpm install && pnpm build   # builds the panel into src/openmymemo/static/ (committed)
cd web && pnpm test                    # panel tests
```

Panel development: run `openmymemo serve --no-open`, then `pnpm dev` in `web/` (port 5173, proxies `/api` to 8787, or to `OPENMYMEMO_PORT`). Add `?desktop=1` to the URL to see the Mac app's layout.

### Mac app

`desktop/` is a [Tauri](https://tauri.app) shell around the same panel. It bundles `uv` and this package; on first launch uv downloads Python and the dependencies into `~/Library/Application Support/io.github.r227bout.sharemymemo/`, then the app runs `openmymemo serve`. If a server for the same folder already runs (Claude Desktop's extension, or `openmymemo serve`), the app uses it. Needs Rust (`rustup`) and Node.

```bash
cd web && pnpm build                   # the panel the app shows
cd desktop && pnpm install
pnpm tauri dev                         # run it; OPENMYMEMO_HOME=/tmp/omm-demo to use another folder
CI=true pnpm tauri build --bundles app,dmg  # → desktop/src-tauri/target/release/bundle/
```

Release builds sign their update files with the updater key in the repository secrets (`.github/workflows/release.yml`); without the key, add `--config '{"bundle":{"createUpdaterArtifacts":false}}'` to `pnpm tauri build`.

To pull a new upstream OpenMyMemo release into this fork, run `python scripts/sync_upstream.py check` and follow [docs/UPSTREAM_SYNC.md](docs/UPSTREAM_SYNC.md): this is a manual, local-only helper (nothing runs on a schedule and nothing ships in the app). ShareMyMemo's brand/theme/i18n layers live in separate `smm.*` / locale files so upstream updates merge cleanly; after resolving conflicts, `python scripts/sync_upstream.py verify` (also run by `finish`) checks that every ShareMyMemo customisation survived.

To build an offline variant locally, stage the runtime and wheelhouse first and then add `offline/` to `bundle.resources`:

```bash
python3 scripts/stage_offline.py       # needs Python 3.9+ and uv on PATH; writes desktop/src-tauri/offline/
cd desktop
pnpm tauri build --bundles app,dmg --config '{"bundle":{"resources":{"core/":"core/","offline/":"offline/"},"createUpdaterArtifacts":false}}'   # macOS
pnpm tauri build --bundles nsis --config '{"bundle":{"resources":{"core/":"core/","offline/":"offline/"},"createUpdaterArtifacts":false,"windows":{"webviewInstallMode":{"type":"embedBootstrapper","silent":true}}}}'  # Windows
```

Note: the offline bundle folders (`offline/`, `.offline-stage/`) are gitignored. Official releases built by `release.yml` publish only the standard builds (`mac`, `windows`), which are also the only builds in `latest.json`; offline bundles are only produced by local/custom builds that stage `offline/` themselves. On Windows, the same commands build an installer (`pnpm tauri build --bundles nsis`, needs Python and the Visual Studio C++ build tools that Rust uses); `scripts/stage_desktop.py` also builds `desktop/launcher`, the `openmymemo.exe` the app installs for AI apps, since Windows has no `sh` for the Mac app's launcher script.

Local builds are signed ad hoc, so macOS asks once before opening them (see [The Mac app](#the-mac-app)); the release workflow signs and notarizes when the Apple Developer secrets are set (`.github/workflows/release.yml` lists them). `CI=true` makes Tauri skip the Finder scripting that lays out the disk image window, which otherwise asks for permission to control Finder. On every start the app writes the `openmymemo` launcher AI apps run to `~/Library/Application Support/io.github.r227bout.sharemymemo/bin/`; it keeps working when the app is moved. The server's log is in `~/Library/Logs/io.github.r227bout.sharemymemo/core.log`.

## Help and contributing

- **Something not working?** Run `openmymemo doctor`. It checks the memory folder, uv, the panel and each AI app, and says what to fix, without printing your memories. If that doesn't solve it, [open an issue](https://github.com/R227BOUT/ShareMyMemo/issues/new/choose) and paste its output.
- **Ideas and questions** are welcome as issues too. Bigger changes start as a proposal.
- **Feedback:** "Send feedback" at the bottom of the panel (in the Mac and Windows app: Settings → Help, or Help → Send Feedback… in the Mac menu bar), or `openmymemo feedback`. It opens a GitHub issue (public) or an email (private) with your version and system filled in; please don't include your memories.
- **Contributing:** see [CONTRIBUTING.md](https://github.com/R227BOUT/ShareMyMemo/blob/main/CONTRIBUTING.md) for how to set up, test and send a pull request.
- **Where OpenMyMemo is published and listed:** [docs/distribution.md](https://github.com/MyMemoAI/openmymemo/blob/main/docs/distribution.md).

## Relationship to MyMemo

Published by MyMemo, but independent of it: no MyMemo account or service is needed, and everything works without them. Three optional pieces talk to MyMemo, and each does nothing until you turn it on:

- **OpenMyMemo Cloud**, the relay for ChatGPT and claude.ai on the web, once you sign in and link this computer.
- **MyMemo Memory sync**, which keeps a copy of your folder in MyMemo so that MyMemo's AI and the web apps can use it even while this computer is off, after a consent of its own. MyMemo then works like any connected app: what its AI changes comes back as changes you review, and when the two disagree, your folder wins.
- **MyMemo's hosted model** for the [OpenMyMemo Assistant](#openmymemo-assistant-optional), once you choose it and sign in.

## License

Apache-2.0
