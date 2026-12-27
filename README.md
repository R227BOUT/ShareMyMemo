# ShareMyMemo

> 面向国内用户的多 AI 本地共享记忆库（下文简称 SMM）：**跨 AI 记忆共享与项目接力**——一个 AI 做到一半，换个工具接着做。中英双语界面、国内网络加速、原生适配 WorkBuddy / 豆包工作 / ZCode / Qoder 等国产 AI 客户端。你的 AI 记忆就是一个本地文件夹——任何模型都能读写它，每一次改动你都看得见、可撤销。**它自己不接大模型：记忆的读写靠你已经接入的 AI Agent 完成，不需要额外的 LLM、没有按 token 计费的账单。**

> **写什么、写到哪里，先记住这一条：项目交接时写入文档，其他碎片内容写入记忆。**
>
> - **项目交接（项目接力）→ 文档（Documents，文件里是 `type: document`）**：一个项目的背景、目标、进度、约定、待办，整篇写进一份文档，比如「项目 X 交接说明」。文档是一整篇散文（上限 20,000 字符），AI 读到的是**完整原文**，而且排在其他记忆之前；**项目接力**——一个 AI 做到一半、换个 AI 接着做——靠的就是这份文档：读一份就接上了，不用在一堆碎片里自己拼。在面板左侧 **文档** 页新建 / 编辑，或让 AI 写入。
> - **其他碎片内容 → 记忆（Memories）**：单独的一条偏好、结论、踩过的坑、一条事实，一条一条写进记忆，按主题归类（文件见 `memories/*.md`）。方便搜索、增删、逐条确认，也不会把文档写成一锅粥。
> - 想让 AI 照着做，把面板左侧 **提示词模板** 页里的规矩模板粘进各 AI 的「自定义指令 / 规则 / 记忆」：「大项目交接写文档，小经验写记忆」。格式细节见下文 **[记忆文件夹](#记忆文件夹)**。

<!-- mcp-name: io.github.MyMemoAI/openmymemo -->
<!-- ShareMyMemo is an Apache-2.0 fork/community edition of MyMemoAI/openmymemo. The mcp-name marker above and the Python package name `openmymemo` are kept unchanged for format/protocol compatibility; ShareMyMemo is not an official MyMemoAI release. -->

> v1.0.0. 基于上游 [OpenMyMemo](https://github.com/MyMemoAI/openmymemo) `v0.5.1`。本仓库更新记录见 [CHANGELOG.md](https://github.com/Rob227/ShareMyMemo/blob/main/CHANGELOG.md)，记忆文件夹格式见 [docs/MEMORY_FORMAT.md](https://github.com/Rob227/ShareMyMemo/blob/main/docs/MEMORY_FORMAT.md)，上游更新记录见 [上游 CHANGELOG](https://github.com/MyMemoAI/openmymemo/blob/main/CHANGELOG.md)。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Rob227/ShareMyMemo/main/docs/images/panel-memories-dark.png">
  <img alt="ShareMyMemo 面板：左侧按主题分组展示记忆，右侧是标有「编辑记忆」的修改区，以及版本历史（旧版本完整内容保存在记忆文件夹的 .sharemymemo/history.jsonl 里）" src="https://raw.githubusercontent.com/Rob227/ShareMyMemo/main/docs/images/panel-memories-light.png">
</picture>

## 与上游的关系与当前状态

- **当前阶段：Phase 1（1.0.0）**。ShareMyMemo 正在把国内汉化补丁版验证过的能力升级为源码原生实现，已完成的核心改造：原生中英双语切换（界面 + 后端提示 + 默认分组显示名映射）、国内 PyPI / Python 镜像加速（设置页可关）、WorkBuddy / 豆包工作 / ZCode / Qoder / LobsterAI / DuMate 等国产客户端默认卡片、「提示词模板」页（内置 4 大类场景的可复制提示词），以及手型光标、不乱弹浏览器、归档后可彻底删除、更换记忆文件夹时自动询问并把原文件夹内容复制过去等交互修复。**正式安装包请从本仓库的 [Releases](https://github.com/Rob227/ShareMyMemo/releases) 获取 `v1.0.0` 及以上版本**（ShareMyMemo 从 1.0.0 起使用独立版本号；早期内测版沿用上游编号 0.5.2，请勿把上游安装包当作 ShareMyMemo 使用）。
- **上游来源（Attribution）**：本项目基于原作者 **Leo / MyMemo** 的开源项目 [https://github.com/MyMemoAI/openmymemo](https://github.com/MyMemoAI/openmymemo) 二次开发，基线版本 **v0.5.1**（commit `ba82be39c4dda60faf3d2ee95f17b1474776c3fd`），遵循 **Apache License 2.0**（见根目录 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)）。
- **非官方声明**：ShareMyMemo 是独立维护的社区版本，与 MyMemoAI 官方无隶属或背书关系。所有核心记忆读写与检索均在本机完成。
- **记忆目录兼容**：默认记忆文件夹为 `~/ShareMyMemo`（Windows 为 `C:\Users\<用户名>\ShareMyMemo`）；电脑上只有旧版默认的 `~/OpenMyMemo` 时继续使用它，不会把记忆拆到两个文件夹。记忆库内部的元数据目录已改名为 `.sharemymemo/`：旧库首次打开时会把原来的 `.openmymemo/` 自动改名过去（历史、设置、提案原样保留），旧版留下的 `.openmymemo-backup` 备份也继续认。纯文本 Markdown 格式与上游完全一致，你在上游版积累的现有记忆可直接沿用，也可与兼容工具共享。
- **macOS 首次打开说明**：ShareMyMemo 为 Apple Silicon（`arm64`）与 Intel（`x86_64`）分别原生构建，当前版本采用 ad hoc 签名（未做 Apple 公证）。首次打开如被 Gatekeeper 拦截，请在 **系统设置 → 隐私与安全性 → 安全性** 中点击 **仍要打开**（或按住 Control 点应用图标选「打开」）放行一次即可。macOS 上的自动化测试、双架构编译校验与后端真实启动冒烟测试均在 GitHub 原生 macOS runner 上执行；实体 Mac 的桌面交互与客户端连接反馈欢迎提交 Issue。

> 以下正文由上游 v0.5.1 README 完整中译，并已按本仓库的实际构建与发布情况调整。

---

## 国内适配说明（ShareMyMemo 新增）

### 实际使用示例：一个 AI 写入，另一个 AI 读出来接着做（项目接力）

![三个 Agent 共用同一个记忆库的实测拼图：左 WorkBuddy.AI 把一条记忆写进 SMM；中 豆包工作读出 WorkBuddy 刚写的记忆，并写下自己的会话接续结论；右 Antigravity 一次读出今天 WorkBuddy 和豆包分别写入的记忆](https://raw.githubusercontent.com/Rob227/ShareMyMemo/main/docs/images/cross-ai-example.jpg)

左：**WorkBuddy** 写一条记忆进 SMM 并回读确认。中：**豆包工作** 说「读取 SMM 中 WorkBuddy 最新写入的一条记忆，并复述内容」，读出后自己又写了一条新记忆。右：**Antigravity** 一次读出「今天 WorkBuddy 和豆包分别写入的记忆」，两个 AI 各写的一条都在。三个客户端之间没有互相配置，只是连到同一个本地记忆文件夹。这就是**项目接力**：一个 AI 丢下的上下文，下一个 AI 连上来就能接住。

### 读写是自动的吗？—— 不会自动抓取各 AI 的记忆，要靠 AI 主动调用

先说不自动的部分：ShareMyMemo **不会**去读 WorkBuddy、豆包、GPT 等应用自己存的内置记忆（那些记忆各有各的存储位置和格式，SMM 拿不到），也不会写进它们的内置记忆。SMM 只有自己的一份本地记忆库，通过 MCP 工具交给 AI：

- 读：`memory_context`（载入记忆，可按主题）、`memory_search`（搜索）、`memory_get`（按 id 取）
- 写：`memory_propose`（提议新增 / 修改 / 归档，生成一条待确认的变更）

**这些工具什么时候被调用，由 AI 自己决定。** SMM 的 MCP 服务器在连接说明里要求模型「对话开头先调 `memory_context`，学到长期有效的信息就调 `memory_propose`」，但各家客户端是否把这段说明交给模型、模型是否照做并不一致。实测情况：

| 客户端 | 要不要手动说「读/写 SMM」 |
| --- | --- |
| Claude Code、Codex、Gemini CLI 的插件/扩展 | 带会话开始钩子或上下文文件，新会话会载入记忆（Codex 需先在应用里信任 hook） |
| Claude Desktop、Cursor 等遵守 MCP 服务器说明的客户端 | 通常会自己调 `memory_context`，但不保证每次 |
| WorkBuddy / WorkBuddy.AI、豆包工作、ZCode、Qoder、Antigravity 等只把 MCP 工具交给模型的客户端 | **要自己说**，比如「读取 SMM」「把这条记到 SMM」，它才会去调工具（上面那张实测图就是这么用的） |

想让国产客户端也尽量自动：面板左侧 **提示词模板** 页有一份可粘进各 AI「自定义指令 / 规则 / 记忆」的规矩模板，粘一次之后它就会按「开头先读 SMM、有长期信息就写 SMM」来做；平时的交接、找回、纠错等场景也可以直接复制那里的现成话术。

### 默认接入的国产 AI 客户端

打开面板 **连接 AI 应用** 页，默认就能看到「国内常用」筛选标签，国产卡片排在前面；点 **连接** 即可写入配置（或按卡片提示一键安装 / 复制配置），无需手改 JSON。

| 客户端 | 默认接入方式 | 说明 |
| --- | --- | --- |
| WorkBuddy / WorkBuddy.AI | 本地 MCP 配置文件（一键写入） | 与上游同一记忆库，连接后记得在应用里点「信任」 |
| 豆包工作（豆包） | HTTP MCP 连接器（写入当前面板实际端口） | 端口不是写死的 8787，面板动态端口会真实写入 |
| ZCode（智谱） | 写入 `~/.zcode/cli/config.json` 的 `mcp.servers` | 上游无官方插件时的原生配置接入 |
| Qoder（国际版） | 官方 DeepLink 一键安装 + 手动片段兜底 | 深链失败时卡片内可直接复制 JSON |
| Qoder CN（国内版） | 配置文件 / 手动片段（待真机实测标记已如实展示） | 国内版路径与 DeepLink 以 Phase 2 真机实测为准 |
| LobsterAI（网易有道） | 手动添加指引（含完整 JSON 片段与端口） | Phase 2 会做 UI 实测精修 |
| DuMate（百度） | 手动添加指引（含 JSON 片段） | 沙箱能否访问 127.0.0.1 以 Phase 2 实测为准 |
| Cherry Studio / Trae / Qwen Code | 上游已支持一键接入，本次提前并标「国内常用」 | 国内用户常用，已归入国内筛选 |

### 用的时候需要开着 ShareMyMemo 吗？

分两种接入方式，区别就在这里：

- **stdio（本地进程）—— 不需要。** WorkBuddy、WorkBuddy.AI、ZCode、Qoder、Cursor、Claude Desktop、Codex 等绝大多数应用都走这种方式。AI 应用需要记忆时会自己启动本机的 `openmymemo.exe mcp …` 子进程（ShareMyMemo 的本地引擎），不弹 ShareMyMemo 窗口，也不需要桌面端正在运行；退出 AI 应用后子进程随之结束。这个子进程如果先于桌面端起来、8787 端口又空着，它会顺手把面板服务也挂上（等于顺带起了 review 面板的本地服务），但这不是必需条件。
- **HTTP（本机地址 + 令牌）—— 需要。** 豆包工作等走 HTTP 连接器的应用，只会去请求 `http://127.0.0.1:<端口>/mcp`，**不会去启动 ShareMyMemo**。所以用这些应用时要开着 ShareMyMemo：关掉窗口没关系（应用留在系统托盘，服务还在跑），从托盘「退出」或重启后没再打开就连不上（连接被拒绝）。常用的话可以在 **设置 → 常规 →「开机自动启动」** 里让它随系统启动并常驻后台。

### 网络与安装包

- **国内镜像默认开启**：首次安装 / 更新 Python 环境时默认走阿里云 PyPI 镜像与 npmmirror 的 Python 运行时镜像；若你已设置 `UV_DEFAULT_INDEX` / `UV_PYTHON_INSTALL_MIRROR` 环境变量，以你的环境变量为准。开关位置：**设置 → 常规 → 从国内镜像下载**。
- **Release 只提供轻量标准安装包**：每次正式发布只发布下列标准包（体积小；首次启动时联网经国内镜像安装一次 Python 运行环境，装好后日常使用记忆、面板与本地 MCP 服务均在本机运行，不依赖云端）：
  - Windows：`ShareMyMemo-<version>-x64-setup.exe`（安装版）、`ShareMyMemo-<version>-x64-portable.zip`（便携版，解压即用，数据放在同目录 `data\`）
  - macOS：`ShareMyMemo-<version>-arm64.dmg`（Apple 芯片）、`ShareMyMemo-<version>-x86_64.dmg`（Intel 芯片）
  - 安装包约 14–22 MB；自动更新只针对标准包（`latest.json`），所有安装包都列入 Release 的 `SHA256SUMS.txt` 供核对。
  - 源码保留了离线安装能力（`scripts/stage_offline.py` 与桌面端离线分支代码），仅供有内网 / 断网需求的团队自行构建内嵌 Python 环境的定制包；官方 `release.yml` 不再构建和发布离线安装包。
- **提示词模板页**：左栏「提示词模板」内置交接班、记忆找回、写文档、纠错与排查等场景的可直接复制提示词，以及一份可粘贴进各 AI「自定义指令」的规矩模板；中英双语随界面语言切换。提示词中使用简称 SMM 指代 ShareMyMemo——通过 MCP 连接的 AI 也能识别（服务器自述中已写明）。

## 缘起（译自上游作者 Leo）

2026 年 10 月 2 日，我的 OpenAI 账号在没有警告、没有具体解释的情况下被封禁。我从 2022 年底 ChatGPT 发布起一路用到封号那天，它的年度总结显示我的使用量排在用户前 1%。我提交了申诉，再也没有收到回复。近四年的对话，以及 ChatGPT 对我的全部了解，随账号一起消失了。

我曾以为那份记忆是我的。但它不是。它存在 OpenAI 的服务器上，挂在一个他们随时可以关闭的账号里；账号一关，记忆就没了，你连找谁要回都不知道。

OpenMyMemo——今天 ShareMyMemo 所继承的项目——就是我当时希望拥有的东西：AI 记忆作为自己电脑上的一个文件夹。任何模型都能读它，模型做的每一次改动我都看得见、可撤销，没有任何一家公司能把它拿走。

## 开始使用

有两条路。两条路用的是同一个记忆文件夹、同一个面板、同一个核心，可以切换，也可以同时用。

### Mac 应用

面向所有人：不用终端、不用改配置文件、不用自己装 Python。

1. 从 [Releases](https://github.com/Rob227/ShareMyMemo/releases) 下载对应你 Mac 的磁盘镜像：Apple 芯片（M1 及以后）用 `ShareMyMemo-<version>-arm64.dmg`，Intel 芯片用 `ShareMyMemo-<version>-x86_64.dmg`（macOS 12 或更新；不确定型号看  → 关于本机："芯片：Apple …" 或 "处理器：… Intel …"）。
2. 打开镜像，把 ShareMyMemo 拖进「应用程序」（直接从镜像打开时，它会主动提议帮你搬过去）。
3. 从「应用程序」启动。上游正式版有签名和公证；**ShareMyMemo 目前为 ad hoc 签名**（没有付费 Apple Developer ID），首次打开：macOS 15 及以后，先试着打开，然后到 系统设置 → 隐私与安全性 点 **仍要打开**；更早版本右键应用选 **打开**。
4. 首次启动会在 `~/Library/Application Support/io.github.r227bout.sharemymemo/` 下准备 Python 及运行库，默认经国内镜像下载。只有这一次需要联网；之后应用几秒内启动，日常记忆使用全在本地。
5. 简短引导会把 Mac 上的 AI 应用逐个一键连上，并把 ChatGPT、Claude 或 Gemini 已有的记忆搬进来。你的记忆存放在 `~/ShareMyMemo`。

应用在独立窗口里展示面板，菜单栏图标会显示待查看的变更数；AI 应用改动记忆时会发通知。还可以按你选的时间发送昨日摘要、变更积压超过 3 天时提醒、出现新的安全问题（比如记忆里存了密码）时提示。每类通知在 设置 → 常规 各有独立开关；通知只带数量和应用名，绝不包含记忆内容。应用每天检查一次新版本，安装前会先征求同意（设置 → 常规 可关闭；菜单 ShareMyMemo → 检查更新… 可立即检查）。更新只替换应用本体并重启，不会动你的记忆文件夹。0.2.9 及更早版本无法自更新：重新下载磁盘镜像拖进「应用程序」即可。

应用还会安装一个 `openmymemo` 命令，供它连接的 AI 应用调用（位置见 设置 → 高级）。它就是下面「命令行」一节的完整工具，你在终端里也能直接用。

### Windows 应用

支持 Windows 10 / 11（64 位 x64）。

1. 从 [Releases](https://github.com/Rob227/ShareMyMemo/releases) 下载 `ShareMyMemo-<version>-x64-setup.exe`（标准安装版，首次启动经国内镜像下载 Python 环境）并运行。不想安装？改用 `ShareMyMemo-<version>-x64-portable.zip`：解压到任意位置，运行 `openmymemo-desktop.exe`；`portable.flag` 会让 Python、虚拟环境、缓存、日志和设置全部放在同级 `data\` 目录，整个文件夹可以随意搬走或装进 U 盘（首次启动同样只需联网下载一次 Python 环境）。安装界面提供简体中文 / English，可在 **选择安装位置** 页自定义目录（默认 `%LOCALAPPDATA%\ShareMyMemo`），仅安装给当前用户、不需要管理员权限。也支持静默安装指定目录：`ShareMyMemo-<version>-x64-setup.exe /S /D=D:\Apps\ShareMyMemo`（`/D=` 必须是最后一个参数）。安装包尚未签名，Windows SmartScreen 可能提示「已保护你的电脑」：点 **更多信息** → **仍要运行**。桌面与开始菜单快捷方式使用 ShareMyMemo 图标，安装器还会刷新资源管理器的图标缓存，从旧版升级不会残留旧图标。
2. 首次启动会在 `%LOCALAPPDATA%\io.github.r227bout.sharemymemo\` 下准备 Python 及运行库（默认走国内镜像，只有这一次需要联网）。启动页会分阶段显示进度（检查运行时 → 下载 Python 与依赖 → 启动本地服务），带进度条和已等待时间，不会看起来像卡死。之后应用几秒内启动，日常使用全在本地。
3. 同样的引导会连接你的 AI 应用、搬运其他助手已有的记忆。你的记忆存放在 `%USERPROFILE%\ShareMyMemo`。

关闭窗口后应用驻留系统托盘，从托盘退出。它的 `openmymemo` 命令位于 `%LOCALAPPDATA%\io.github.r227bout.sharemymemo\bin\openmymemo.exe`。自更新方式与 Mac 版相同（先征求同意）；卸载走 设置 → 应用。无论更新还是卸载，都不会动你的记忆文件夹。

### 命令行

面向开发者，以及习惯终端的人。没有任何功能是关在应用里的：应用做的每件事都是命令，文件夹格式（[docs/MEMORY_FORMAT.md](https://github.com/Rob227/ShareMyMemo/blob/main/docs/MEMORY_FORMAT.md)）就是接口。需要 [uv](https://docs.astral.sh/uv/)。**ShareMyMemo 用户注意**：本项目不发布到 PyPI（避免占用 MyMemoAI 的命名空间），`uv tool install openmymemo` 装的是上游英文包。要安装带中英双语面板和国内镜像的 ShareMyMemo 命令行，请用：

```bash
uv tool install git+https://github.com/Rob227/ShareMyMemo.git
```

上游的 PyPI 安装方式（保留备查）：

```bash
uv tool install openmymemo                   # 来自 PyPI；`uv tool upgrade openmymemo` 更新
```

`uvx openmymemo …` 免安装直接运行；它连接的 AI 应用也会用 `uvx openmymemo` 启动服务。想用最新代码，克隆仓库后 `uv tool install ./openmymemo`。

```bash
openmymemo init                              # 创建 ~/ShareMyMemo，含 14 个默认主题
openmymemo apps                              # 列出本机 AI 应用及连接状态
openmymemo connect cursor                    # 连接其中一个：claude-desktop、claude-code、codex、cursor、vscode …
openmymemo disconnect cursor                 # 移除它的 ShareMyMemo 条目并收回访问权限
openmymemo import chatgpt                    # 粘贴 ChatGPT「管理记忆」页面，导入到「From ChatGPT」主题
openmymemo import auto ~/.claude/CLAUDE.md   # 其他应用的记忆文件：CLAUDE.md、AGENTS.md、GEMINI.md、rules、memory.md
openmymemo import auto ~/.claude/CLAUDE.md --document  # 或整份保留，作为一个文档导入
openmymemo sort                              # 把导入的记忆逐条归档到主题
openmymemo serve                             # 打开面板 http://127.0.0.1:8787
openmymemo status                            # 记忆安全分，以及扣分最多的三项
openmymemo brief                             # 昨天记忆里发生了什么（--date 查其他日期）
openmymemo review                            # AI 自你上次查看后改了什么：保留、编辑或撤销
```

`connect` 只改应用自己的 MCP 配置（先备份）或运行应用自己的 `mcp add` 命令，并提示你重启该应用；无法安全代改时，会打印出可粘贴的配置。更多命令：`doctor`（应用读不到记忆时检查环境并给出修法，不打印记忆内容）、`approval on|off`（开启后每条 AI 变更都等你确认）、`context --connector <id>`（某个 AI 实际收到什么）、`export --format claude|chatgpt|markdown|json`、`search`、`add`、`connector add|list|config|rotate|remove`（手工管理配置）、`setup codex`（每次 Codex 会话开头自动载入记忆）。用 `--vault` 或 `OPENMYMEMO_HOME` 可以把记忆文件夹放到别处。

#### 插件

**装几个都行：它们共享同一份记忆。** 每个插件默认都用同一个 `~/ShareMyMemo` 文件夹（首次使用时创建），所以你告诉 Claude 的事，Codex 下个会话就知道，反之亦然。在应用支持的前提下，每个插件都会把记忆载入新会话——开头是一行「AI 自你上次查看后改了什么」的摘要——并在应用运行期间于 `http://127.0.0.1:8787` 提供面板。除特别注明外都需要 [uv](https://docs.astral.sh/uv/)。

| 应用 | 接入方式 |
| --- | --- |
| **WorkBuddy / WorkBuddy.AI（腾讯）** | 面板 → 连接 AI 应用 → **连接**（stdio 本地进程，写入 `~/.workbuddy/mcp.json` / `~/.workbuddy-ai/mcp.json`）。随后在 WorkBuddy 左侧打开「连接器」，找到 **ShareMyMemo（SMM）** 点「信任」授权启用，重启 WorkBuddy 生效。 |
| **豆包工作（字节跳动）** | 面板 → 连接 AI 应用 → **连接**（HTTP 连接器：本机地址 + 访问令牌，端口随面板实际端口生成）。按卡片提示到 豆包工作 → 插件·技能·伙伴 → 连接器 → 添加 → 新建自定义连接器，填入 URL 与令牌即可。 |
| **ZCode（智谱）** | 面板 → 连接 AI 应用 → **连接**（stdio 本地进程，写入 `~/.zcode/cli/config.json` 的 `mcp.servers`）。 |
| **Qoder / Qoder CN（阿里巴巴）** | 面板 → 连接 AI 应用 → **连接**（官方 DeepLink 一键添加；深链失败时复制 JSON，在应用的 MCP 服务里手动添加）。 |
| **LobsterAI（网易有道）** | 面板 → 连接 AI 应用 → **连接**，复制 JSON 到 LobsterAI → 设置 → MCP 服务 → 添加（粘贴后点「测试」）。 |
| **DuMate（百度）** | 面板 → 连接 AI 应用 → **连接**，复制 JSON 到 DuMate → 插件·技能 → + 添加 → 自定义连接器 → JSON 导入。 |
| **Trae / Cherry Studio / Qwen Code** | 面板 → 连接 AI 应用 → **连接**（一键添加链接，或复制 JSON 手动粘贴）。 |
| **Claude Desktop** | 用 `uv run python scripts/build_mcpb.py` 从本仓库构建 `openmymemo-<version>.mcpb`（ShareMyMemo 不发布 mcpb 到上游的 Release，装上游的包是英文版），双击安装（或 设置 → 扩展）。什么都不用填：记忆文件夹留空即用 `~/ShareMyMemo`。装完完全退出 Claude Desktop 再打开。它自带 Python 与依赖安装，不需要 uv。 |
| **Claude Code** | `/plugin marketplace add MyMemoAI/openmymemo`，然后 `/plugin install openmymemo@openmymemo`，重启 Claude Code。会添加 `/openmymemo:memory` 和 `/openmymemo:remember`。 |
| **Codex** | 三步，见下文 [Codex](#codex)。 |
| **Gemini CLI** | `gemini extensions install https://github.com/Rob227/ShareMyMemo`（装本仓库的版本；上游那条装的是英文版），重启 Gemini CLI。默认用 `~/ShareMyMemo`；换其他文件夹请改用 `openmymemo connect gemini-cli`。 |
| **Cursor** | 面板 → 连接 AI 应用 → **连接**，或 `openmymemo connect cursor`。 |
| **VS Code** | 面板 → 连接 AI 应用 → **连接**，或 `openmymemo connect vscode`。 |

> 国产应用都走面板里的一键「连接」；面板的卡片上会标出每个应用的接入方式：**stdio**（应用直接启动本机的 ShareMyMemo 本地进程，绝大多数应用都是这种，推荐）或 **HTTP**（本机地址 + 访问令牌，豆包工作使用）。

**装完插件后请完全退出应用再重新打开**，让它加载 ShareMyMemo。首次启动会下载 Python 及依赖（快网约 5 秒；Codex 给 MCP 服务器的时限是 10 秒）。如果应用随后提示 ShareMyMemo 服务器启动失败，再重启一次。

**然后在浏览器打开面板 [http://127.0.0.1:8787](http://127.0.0.1:8787)**（就是文首截图那个页面），建议收藏。Claude Desktop、Claude Code、Codex 或 Gemini CLI 运行期间它一直在。面板包含：首页（告诉 ShareMyMemo 有什么新变化的输入框、等你决定的变更、记忆安全分）、你的记忆、AI 改了什么（变更确认）、每个应用实际收到的原文（AI 能读到什么）、已连接的应用（连接 AI 应用）。不用插件时，`openmymemo serve` 也会启动面板并打开浏览器。

**插件运行和改动了什么。** 每个插件都在自己目录内用 `uv run --frozen` 启动 ShareMyMemo，库版本与 `uv.lock` 完全一致；依赖从 PyPI 一次性下载，uv 缺 Python 时从 GitHub 的 python-build-standalone 下载。Claude Code 插件会增加：

- 一个 MCP 服务器，工具列表见下文[手动连接 AI 应用](#手动连接-ai-应用)。它读写你的记忆文件夹（`~/ShareMyMemo`，首次使用时创建），并在 `127.0.0.1:8787` 提供面板，其他设备无法访问；
- 会话开始钩子（`integrations/hooks/session-start.sh`）：为每个新会话注入 Claude Code 有权读取的记忆（即 `openmymemo context --connector claude-code` 的输出）和一行 AI 变更摘要；ShareMyMemo 未配置时什么都不加；
- 会话结束钩子（`integrations/hooks/session-end.sh`）：除非你开启了助手的「读取会话」并允许 Claude Code，否则它不输出、不执行任何事。开启后，后台进程会把会话片段发给你选的模型（见[助手（可选）](#助手可选)）；
- `memory` 和 `remember` 技能，以及 `codex-setup`——它只在 Codex 里有作用：经你同意后，把 ShareMyMemo（`openmymemo`）的会话钩子写进 `~/.codex/hooks.json`。

插件从不擅自修改应用的设置或权限。其他 AI 应用的 MCP 设置，只有当你在面板里对它点了「连接」或运行了 `openmymemo connect` 才会被改动，且改之前会先备份。除[隐私政策](#隐私政策)列出的可选功能外，没有任何东西会上网。

##### Codex

需要 [uv](https://docs.astral.sh/uv/)。第 2、3 步只需做一次：Codex 不执行插件自带的钩子，所以 ShareMyMemo 要注册自己的会话开始钩子。

1. **安装插件。** 在终端执行：

   ```bash
   codex plugin marketplace add MyMemoAI/openmymemo
   codex plugin add openmymemo@openmymemo
   ```

   然后重启 Codex：完全退出 ChatGPT 桌面应用再打开，或终端里重新运行 `codex`。

2. **配置钩子。** 新开一个 Codex 会话，让它「set up ShareMyMemo」。它会把钩子加进 `~/.codex/hooks.json`，不动你已有的钩子。装过命令行版的话，`openmymemo setup codex` 效果相同。
3. **信任钩子。** ChatGPT 桌面应用里：设置 → Coding → Hooks，信任 "Loading your OpenMyMemo memory"。或在终端运行 `codex`，输入 `/hooks`，选中 SessionStart 信任。两处共享同一份设置，任一处信任即全局生效。

从下一个新会话开始，Codex 每次都会带着你的记忆启动。插件同时提供 `memory`、`remember` 和 `codex-setup` 技能。

#### 手动连接 AI 应用

- **本地进程（推荐）：** Claude Desktop、Claude Code、Cursor、Codex 等 stdio MCP 客户端。`openmymemo connect <app>` 会替你写好配置（`openmymemo apps` 列出支持的应用）；其他应用用 `openmymemo connector add <name>` 生成带绝对路径的配置粘贴。给每个应用独立的 `--connector`，权限和日志才能分开。
- **从 MCP Registry：** 上游 OpenMyMemo 已收录在官方 [MCP Registry](https://registry.modelcontextprotocol.io)，标识为 `io.github.MyMemoAI/openmymemo`，支持浏览 Registry 的客户端可以直接安装（以 `uvx` 运行）。
- **本地 HTTP：** `openmymemo connector add <name> --http` 生成令牌（只显示一次），配合 `openmymemo serve` 在 `http://127.0.0.1:8787/mcp` 使用。
- **网页版 ChatGPT 与 claude.ai，经 OpenMyMemo Cloud（可选）：** 它们只能访问公网 MCP 服务器，没法像上面那样在你电脑里启动 ShareMyMemo。如果你有 MyMemo Pro / Ultra / 终身版，OpenMyMemo Cloud 会把它们的调用中继回你本机的 ShareMyMemo：在面板登录（连接 AI 应用 → 网页端 → OpenMyMemo Cloud）或运行 `openmymemo cloud link`，然后把它给出的 URL 添加为 claude.ai（设置 → Connectors）或 ChatGPT（需开启 Developer Mode）的自定义连接器。它是中继，不是托管：记忆始终在你电脑里，网页应用只在 ShareMyMemo 运行时才能访问，MyMemo 逐个转发调用、不留存你的记忆。如果你的 MyMemo 账号同时开着 MyMemo Memory，网页应用会优先用那份云端副本，其修改由 MyMemo Memory 同步带回你的文件夹。未登录前它什么都不做，也可以在设置里隐藏。OpenAI 一侧，Codex 不需要它——包括 ChatGPT 桌面应用内置的 Codex。

AI 应用可见的工具：`memory_context`、`memory_search`、`memory_get`、`memory_propose`、`memory_proposals`，外加 `recall` 提示词。

## 支持的应用

| 应用 | 状态 |
| --- | --- |
| WorkBuddy / WorkBuddy.AI（腾讯） | ✅ 面板一键连接（stdio 本地进程）；连接后在应用内「连接器」点「信任」 |
| 豆包工作（字节跳动） | ✅ 面板一键连接（HTTP 连接器：本机地址 + 访问令牌） |
| ZCode（智谱） | ✅ 面板一键连接（stdio，写入 `~/.zcode/cli/config.json`） |
| Qoder / Qoder CN（阿里巴巴） | ✅ 官方 DeepLink 一键添加，或复制 JSON 手动添加 |
| LobsterAI（网易有道）、DuMate（百度） | ✅ 复制 JSON 在应用内粘贴接入 |
| Trae、Cherry Studio、Qwen Code | ✅ 一键添加链接，或复制 JSON 粘贴 |
| Claude Desktop（Chat、Cowork、Code） | ✅ 扩展 |
| Claude Code | ✅ 插件 |
| Codex（CLI，以及 ChatGPT 桌面应用内置的 Codex） | ✅ 插件 |
| Gemini CLI | ✅ 扩展 |
| Cursor、VS Code、Zed、Cline、Kiro、LM Studio、opencode、GitHub Copilot CLI 等 MCP 应用 | ✅ 应用内一键、`openmymemo connect`，或粘贴配置（`openmymemo apps` 列出全部） |
| 网页版 ChatGPT 与 claude.ai | ✅ 经 OpenMyMemo Cloud（可选；需 MyMemo Pro / Ultra / 终身版）：MyMemo 把调用中继到你本机的 OpenMyMemo，因此电脑上的服务必须在运行，记忆仍留在本机。若账号开着 MyMemo Memory，则优先使用那份副本（电脑关机也能用）。 |
| ChatGPT 桌面 / 移动应用的聊天、Claude 移动应用 | 尚未在 OpenMyMemo Cloud 下实测。随时可用 `openmymemo import chatgpt` 把 ChatGPT 的记忆搬过来。 |

## 设计原则

1. 本地文件是唯一事实来源——Markdown + YAML frontmatter，任何编辑器都能打开，可放 iCloud、git 或 Obsidian 库。
2. AI 负责写；你全看得见、可撤销。新增立即生效并进入摘要；改动你亲手写的内容、以及私密主题里的一切，都等你确认。一个开关可让所有变更都等待确认。
3. 所见即所得——面板展示 AI 实际收到的原文，以及谁读过什么。
4. 零依赖——没有数据库、Docker、账号、API key，也没有遥测。
5. 开放协议与开放约定——标准 MCP、Markdown + frontmatter（[Open Knowledge Format](https://github.com/GoogleCloudPlatform/open-knowledge-format) 束）、Obsidian 块 ID、开放的导入导出格式，无厂商锁定。

## 首页

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Rob227/ShareMyMemo/main/docs/images/panel-home-dark.png">
  <img alt="ShareMyMemo 首页：告诉 ShareMyMemo 新变化的输入框、两项等待决定的变更与四项未查看的变更、85 分的记忆安全分与扣分项修法，以及今日动态" src="https://raw.githubusercontent.com/Rob227/ShareMyMemo/main/docs/images/panel-home-light.png">
</picture>

面板默认打开首页：什么需要你处理、记忆状态如何。和 ShareMyMemo 的一切一样，这些由本机规则算出，私密主题永远只显示数量。

- **告诉 ShareMyMemo。** 用自己的话说有什么新情况："我上个月搬到上海了"、"我不再喝咖啡了"。点「预览」，保存前能看到每一条变更；不想存的取消勾选或直接改文字，存下来的都记为你自己的编辑。开了[助手](#助手可选)时，它还会更新或归档旧条目，并在你点预览前就写明文字会落到哪里；不开助手，你输入的按规则作为新记忆保存。
- **记忆安全分**（0–100）：每个问题附修法，例如非私密主题里存了密码 / 密钥 / 卡号、某个应用能读你的私密主题、变更积压超过一周、30 天内没有备份。「全部检查」可展开或收起所有项。`openmymemo status` 给出同样结果，`--json` 给明细。
- **等你处理：** 需要你决定的变更，以及你还没查看的 AI 变更。
- **今天：** 昨日摘要。列出每个 AI 应用存了什么、谁读过哪些主题的记忆，并挑一条较老的记忆请你确认是否仍然成立，可保留、编辑、归档。`openmymemo brief` 输出同样内容。
- **记忆概览**（30 天增长、分组、来源分布）、每个已连接应用的使用与权限、近 7 天的读取与变更。

## 助手（可选）

ShareMyMemo 的核心功能不依赖任何模型：读记忆、写记忆、变更审批、记忆安全分、昨日摘要，全部由本机规则和你已接入的 AI Agent 完成。也就是说，不配任何模型、不联网调用任何 API，它就是完整可用的。「助手」是给愿意多花一点配置的人准备的增强项，只做规则做不好的事——比如把一大段粘贴文本切分成条、按含义扩展搜索词。不想配，跳过这节即可。要开的话，在 设置 → 助手 打开（浏览器面板：连接 AI 应用页底部），或终端执行：

```bash
openmymemo assistant set --kind local --model llama3.2          # 本机 Ollama 或其他服务
openmymemo assistant set --kind key --protocol anthropic --model claude-haiku-5-5 --key   # 自备 API key
openmymemo assistant signin                                      # MyMemo 托管模型（需 MyMemo 套餐，见下）
openmymemo assistant test                                        # 发一个最小请求：看是哪个模型、多快
openmymemo assistant status | off
```

**MyMemo 托管模型**适合不想配 key、也不想本机跑模型的人：在 设置 → 助手 选 "MyMemo"（或 `openmymemo assistant signin`），用 MyMemo 账号登录。它经 MyMemo 服务调用 Claude Haiku 5.5，走 OpenMyMemo Assistant 套餐：$5/月，含每月 $5 的 Claude Haiku 5.5 用量；限时开荒活动期内翻倍为 $10/月，直到 MyMemo 结束活动。设置 → 助手 有本月用量表；`openmymemo assistant plan` 以进度条显示（`[██████░░░░] 62%  $6.20 of $10.00 used this month`），活动期间也会注明。当月额度用完，ShareMyMemo 自动退回纯规则模式，下月重置。未选择并登录前不会向 MyMemo 发送任何东西；MyMemo 与 Anthropic 仅为回答请求处理请求文本本身，MyMemo 不留存任何文本（见 [PRIVACY.md](https://github.com/Rob227/ShareMyMemo/blob/main/PRIVACY.md#mymemos-hosted-model)）。

开启助手后：导入由模型切分成条（预览会标出它漏掉的行），「整理进主题」采用模型建议；AI 应用的搜索和 `openmymemo recall` 会扩展同义词与翻译，并把最佳匹配排前。它还负责：

- **在归档前检查 AI 应用的提案**：字面重叠查不出的重复与矛盾、应用没给主题时补一个主题、疑似健康 / 财务 / 凭据的内容改入私密主题或转为等你确认。检查预算 2 秒（`openmymemo assistant set --check-budget 3` 可调）；超时或失败则按无助手的方式归档，绝不卡住应用。
- **读取聊天导出与 Agent 会话**（导入页「聊天」标签或终端），从最新开始，开始前先显示预计花费；每条建议都附带出处原文，照常进入预览：

  ```bash
  openmymemo import chatgpt-export ~/Downloads/chatgpt-export.zip   # 或其中的 conversations.json
  openmymemo import claude-export ~/Downloads/claude-export.zip
  openmymemo import claude-code-sessions                             # ~/.claude/projects，或单个项目/会话文件
  openmymemo import codex-sessions --max-calls 20                    # ~/.codex/sessions，最新 20 段
  ```
- **把你在首页说的话变成变更**：新增记忆，以及对被替代旧条目的更新或归档。只有允许发送的记忆会随请求出去，私密主题从不发送；未经你确认什么都不保存。
- **在 Claude Code / Codex 会话结束时，保存「应用没记、但会话教会了」的内容**：默认关闭，开启「读取会话」后按应用逐个授权（`openmymemo assistant sessions --allow claude-code`）。由插件的会话结束钩子或 `openmymemo setup codex` 装的 Codex 钩子执行；转录文本只在本机读取、从不存储；产出的是助手提案，每条都带你的原话引用。

**整理记忆库**（`--feature tidy=on` 或 设置 → 助手 的开关）通读你的记忆并归档一批变更：合并近似重复、用后来的记忆替换被它否定的旧记忆、给时效性记忆加复查日期、改写过长条目、询问可能过时的记忆（这类只有你点头才动）。改动你亲手写的记忆同样等你确认，其余立即生效且可撤销。整批变更在变更页和 `openmymemo review` 里显示为「整理记忆库，<日期>：N 项」，可一键全部保留 / 全部撤销；被你拒绝或撤销过的建议不会再提。私密主题永不参与。

```bash
openmymemo tidy --dry-run          # 不发请求：将发送什么、疑似重复、预计调用与 token 数
openmymemo tidy [--topic work]     # 执行（变更页的「整理记忆库」按钮相同）
openmymemo tidy --schedule weekly  # 默认关闭，可选 daily / weekly / monthly
```

单次最多 20 次调用；大文件夹下次继续。定时任务只在面板运行期间（Mac 应用、`openmymemo serve` 或某应用的插件）于本机执行，都不在跑时什么都不做。每个功能有独立开关和规则兜底。用本机模型或自备 key 时可设每月调用与 token 上限；用 MyMemo 托管模型时，套餐月额度即上限。本机模型保证一切留在本机；自备 key 时，功能用到的记忆文本会发给该服务商，私密主题除外。每个请求都记入活动日志，但不记录文本。

### 按含义搜索

关键词搜索找不到「我喜欢喝什么？」对应的"喝茶不喝咖啡"。在 设置 → 助手 打开 **本机按含义搜索**，或：

```bash
openmymemo semantic status                      # 查看模型：大小、语言、许可证
openmymemo semantic on                          # 下载 multilingual-e5-small（推荐）并建索引
openmymemo semantic on --model qwen3-embedding-0.6b   # 质量最好，下载更大
openmymemo semantic off                         # 删除模型与索引
openmymemo recall "我喜欢喝什么？" --max-chars 1500   # 排好序、可直接进提示词或钩子的结果
```

开启时把一个嵌入模型（缺 ONNX Runtime 时装 `openmymemo[semantic]` 附加包）下载到 ShareMyMemo 的本机设置目录——绝不进你的记忆文件夹——并校验每个文件的 SHA-256。记忆文本从不离开电脑。Intel Mac 需 macOS 13+，使用 ONNX Runtime 1.23（其 Intel Mac 最后一版）；更老的机器可改用助手端点上的嵌入模型（见下）。有无助手都能用，且所有搜索入口都受益：AI 应用的 `memory_search`、`openmymemo search` 和面板。`.sharemymemo/index/` 里的索引只是缓存：已自动排除在 git 外，随时可删。助手用本机模型或自备 key 时，也可以直接指定该端点上的嵌入模型（`openmymemo assistant set --embeddings-model nomic-embed-text`）。

## AI 写入时会发生什么

![变更确认页：AI 对你亲手写的记忆的修改、以及往私密主题里加的内容，都在等你决定，可接受、编辑后接受、拒绝](https://raw.githubusercontent.com/Rob227/ShareMyMemo/main/docs/images/panel-changes.png)

- **新增立即生效。** 在你查看前标记为「新增」：可在面板变更页、`openmymemo review`，或下个 Claude Code / Codex 会话开头的一行摘要里看到。
- **改动你亲手写、导入或确认过的记忆，会等你确认。** 私密主题（默认 `health`、`finance`）里的一切同样等你。AI 永远不会悄悄改你写的内容。
- **撤销只需一次点击**——只要该变更仍是这条记忆的最新版本；之后可走记忆的版本历史回滚。
- **「AI 变更需要我确认」** 让所有变更都等待。每个已连接应用还可单独设为只读，或信任它直接写入。
- **在应用里当场决定。** 变更在等待、且该 AI 应用支持提问（MCP elicitation）时，ShareMyMemo 会直接在应用里问你：接受即生效（仍会进入摘要、仍可撤销），拒绝即驳回，取消则继续等待。私密主题一律回 ShareMyMemo 决定。每个应用此开关在连接 AI 应用页设置。
- **文档作为整体变更。** 应用提交文档的新全文，你看到的是逐行 diff。除非该文档上次由应用写入，否则都等你确认；私密文档的变更永远等待。应用不能创建或归档文档。

## 记忆文件夹

```
~/ShareMyMemo/
├── memories/            # 每个主题一个文件：frontmatter 之后一行一条记忆
│   ├── work.md          # - Acme 工程技术负责人 <!-- until: 2026-12 --> ^m7f3a
│   ├── from-chatgpt.md  # 导入的内容，保持原顺序，直到你整理
│   └── working-with-me.md  # 文档（`type: document`）：整篇散文原样保留
├── MEMORY.md            # 生成：默认范围下 AI 看到的全文
├── log.md               # 生成：谁改了什么，最新在前
├── connectors.yaml      # 已连接应用与权限（令牌只存哈希）
└── .sharemymemo/        # 设置、元数据、历史、活动、提案——全部纯文本
```

每个主题文件以 YAML frontmatter 开头（`type`、`title`、`description`、`group`、`private`）。用任何编辑器改 `memories/*.md` 都行：加一行就是新增记忆，删一行就是归档，把一行挪到别的文件就是换主题。ShareMyMemo 下次读取时补上 `^id` 并把变更记入历史。

`type: document` 的文件是文档：一整篇散文（比如你的协作偏好、某个项目的背景），上限 20,000 字符。它的正文是一条记忆，编号 `doc:<文件名>`，AI 应用拿到的是完整原文，且排在其他记忆之前。在面板文档页、`openmymemo doc` 或任何编辑器里创建和修改；应用的读取权限与 `private` 开关和主题的行为一致。其他工具按 [docs/MEMORY_FORMAT.md](https://github.com/Rob227/ShareMyMemo/blob/main/docs/MEMORY_FORMAT.md) 即可读写这个文件夹。

从 v0.1 升级：用 v0.2 打开一次文件夹，文件会补上 frontmatter，其余内容不变，你的审批设置照旧保留。

## 安全

服务只监听 127.0.0.1。面板 API 校验 `Host`、`Origin` 和跨站页面无法伪造的请求头；`/mcp` 必须携带连接器令牌。`health` 与 `finance` 主题默认对所有 AI 隐藏；无论审批开关或应用的写入模式如何设置，AI 对私密主题的改动一律等你确认。

发现漏洞？请按 [SECURITY.md](https://github.com/Rob227/ShareMyMemo/blob/main/SECURITY.md) 的方式私密报告。

## 隐私政策

你的记忆留在你自己的电脑里：不开启 MyMemo Memory 同步，MyMemo 收不到它；ShareMyMemo 没有账号、遥测和统计。你连接的 AI 应用只读取你允许的主题（`health`、`finance` 未经你同意不读），并按各自政策把读到的内容发给自己的模型服务商。ShareMyMemo 联网只发生在：安装或首次启动时下载 Python 及其库；Mac / Windows 应用每天一次检查新版本（不发送任何关于你的信息，可关闭）；以及 OpenMyMemo Cloud——未登录并绑定本机前什么都不做，绑定后网页应用读取的记忆在传输途中经 MyMemo 服务中转。MyMemo Memory 同步是绑定电脑上另一个独立同意项，开启后 MyMemo 保留你记忆的一份副本（私密主题仅在你勾选时），直到你删除。可选的助手功能只在你开启后，把功能用到的记忆文本发给你选的模型：本机模型留在本机；MyMemo 托管模型经 MyMemo 中转给 Anthropic 的 Claude，MyMemo 不留存文本。本机按含义搜索在开启时从 Hugging Face 下载模型，不发送任何内容。完整政策（含各项数据存在哪里）见 [PRIVACY.md](https://github.com/Rob227/ShareMyMemo/blob/main/PRIVACY.md)。

## 开发

```bash
uv sync                                # Python 依赖
uv run pytest                          # 测试
uv run ruff check src tests scripts
uv run python scripts/demo_vault.py /tmp/omm-demo && uv run openmymemo --vault /tmp/omm-demo serve
cd web && pnpm install && pnpm build   # 构建面板到 src/openmymemo/static/（随仓库提交）
cd web && pnpm test                    # 面板测试
```

面板开发：先 `openmymemo serve --no-open`，再在 `web/` 里 `pnpm dev`（端口 5173，`/api` 代理到 8787，或到 `OPENMYMEMO_PORT` 指定的端口）。URL 加 `?desktop=1` 查看桌面应用布局。

### 桌面应用

`desktop/` 是用 [Tauri](https://tauri.app) 给同一面板套的壳，内嵌 `uv` 与本包；首次启动 uv 把 Python 与依赖下载到 `~/Library/Application Support/io.github.r227bout.sharemymemo/`（Windows 为 `%LOCALAPPDATA%\io.github.r227bout.sharemymemo\`），随后应用运行 `openmymemo serve`。若同一记忆文件夹已有服务在跑（某应用的插件，或 `openmymemo serve`），应用直接复用。需要 Rust（`rustup`）和 Node。

```bash
cd web && pnpm build                   # 应用展示的面板
cd desktop && pnpm install
pnpm tauri dev                         # 运行；OPENMYMEMO_HOME=/tmp/omm-demo 可换文件夹
CI=true pnpm tauri build --bundles app,dmg  # macOS 产物 → desktop/src-tauri/target/release/bundle/
pnpm tauri build --bundles nsis        # Windows 安装包（需 Python 与 Rust 所用的 VS C++ 构建工具）
```

正式 Release 会用仓库密钥里的更新签名密钥签署更新文件（见 `.github/workflows/release.yml`）；没有密钥时，给 `pnpm tauri build` 加 `--config '{"bundle":{"createUpdaterArtifacts":false}}'`。

把上游 OpenMyMemo 新版本并入本 fork：运行 `python scripts/sync_upstream.py check`，按 [docs/UPSTREAM_SYNC.md](docs/UPSTREAM_SYNC.md) 操作。这是一个纯手动、纯本地的辅助脚本（没有任何定时任务，也不随应用分发）。ShareMyMemo 的品牌 / 主题 / i18n 定制都隔离在独立的 `smm.*` 与 locale 文件里，上游更新可以干净合并；解决冲突后运行 `python scripts/sync_upstream.py verify`（`finish` 也会跑）检查所有 ShareMyMemo 定制是否完好。

如需本地构建离线版，先预置运行时与 wheel 缓存，再把 `offline/` 加进 `bundle.resources`：

```bash
python3 scripts/stage_offline.py       # 需 PATH 上有 Python 3.9+ 和 uv；写入 desktop/src-tauri/offline/
cd desktop
pnpm tauri build --bundles app,dmg --config '{"bundle":{"resources":{"core/":"core/","offline/":"offline/"},"createUpdaterArtifacts":false}}'   # macOS
pnpm tauri build --bundles nsis --config '{"bundle":{"resources":{"core/":"core/","offline/":"offline/"},"createUpdaterArtifacts":false,"windows":{"webviewInstallMode":{"type":"embedBootstrapper","silent":true}}}}'  # Windows
```

说明：离线构建目录（`offline/`、`.offline-stage/`）已加入 gitignore。`release.yml` 构建的官方 Release 只发布标准包（`mac`、`windows`），`latest.json` 也只列标准包；离线包仅由自行预置 `offline/` 的本地 / 定制构建产出。Windows 上 `scripts/stage_desktop.py` 还会构建 `desktop/launcher`——即应用为 AI 应用安装的 `openmymemo.exe`（Windows 没有 sh，无法用 Mac 版的启动脚本方式）。

本地构建为 ad hoc 签名，macOS 首次打开会询问（见 [Mac 应用](#mac-应用)）；Release 工作流在配置了 Apple Developer 密钥时会签名并公证（所需密钥见 `.github/workflows/release.yml`）。`CI=true` 让 Tauri 跳过磁盘镜像窗口的 Finder 排版脚本，否则会弹出控制 Finder 的授权请求。应用每次启动都会把 AI 应用调用的 `openmymemo` 启动器写到 `~/Library/Application Support/io.github.r227bout.sharemymemo/bin/`，应用搬家后依旧可用。服务日志在 `~/Library/Logs/io.github.r227bout.sharemymemo/core.log`（Windows 为 `%LOCALAPPDATA%\io.github.r227bout.sharemymemo\logs\core.log`）。

## 求助与贡献

- **遇到问题？** 运行 `openmymemo doctor`。它检查记忆文件夹、uv、面板和每个 AI 应用，告诉你该修什么，且不会打印你的记忆内容。解决不了就[提 Issue](https://github.com/Rob227/ShareMyMemo/issues/new/choose)，把它的输出贴进来。
- **想法与提问** 也欢迎开 Issue；较大的改动建议先以提案形式讨论。
- **反馈渠道：** 面板底部「发送反馈」（桌面应用：设置 → 帮助，或 Mac 菜单栏 帮助 → 发送反馈…），或 `openmymemo feedback`。它会带着你的版本与系统信息开一个 GitHub Issue（公开）或邮件（私密）；请不要在反馈里附上记忆内容。
- **贡献代码：** 环境搭建、测试与提 PR 的规范见 [CONTRIBUTING.md](https://github.com/Rob227/ShareMyMemo/blob/main/CONTRIBUTING.md)。
- **OpenMyMemo 的发布与收录渠道：** [docs/distribution.md](https://github.com/MyMemoAI/openmymemo/blob/main/docs/distribution.md)。

## 与 MyMemo 的关系

ShareMyMemo 基于 MyMemo 发布的开源项目，但独立运行：不需要 MyMemo 账号或服务，关掉它们一切照常用。只有三个可选部分会连接 MyMemo，且每个在你开启之前什么都不做：

- **OpenMyMemo Cloud**：网页版 ChatGPT 与 claude.ai 的中继，需登录并绑定本机。
- **MyMemo Memory 同步**：经单独同意后，在 MyMemo 保留你文件夹的一份副本，让 MyMemo 的 AI 和网页应用在本机关机时也能使用。此时 MyMemo 的行为等同一个已连接的应用：它的 AI 改动以「待你审查的变更」形式回来，双方不一致时，以你的文件夹为准。
- **MyMemo 托管模型**：供[助手（可选）](#助手可选)使用，需你主动选择并登录。

## 许可

Apache-2.0
