<script setup lang="ts">
// ShareMyMemo (2026): brand & about page — what this is, why it exists, who made it.
import { computed } from "vue";
import AppIcon from "../components/AppIcon.vue";
import { lang } from "../i18n";
import { LOGO_URL } from "../logo";
import { store } from "../store";

const REPO = "https://github.com/R227BOUT/ShareMyMemo";
const RELEASES = `${REPO}/releases`;
const UPSTREAM = "https://github.com/MyMemoAI/openmymemo";

const ZH = {
  kicker: "关于",
  title: "ShareMyMemo",
  slogan: "一个本地的记忆夹，给所有你在用的 AI 看。",
  intro: "你的偏好、手头的项目和定过的规矩，都存在自己电脑的一个文件夹里。WorkBuddy、ZCode、Qoder、Cherry Studio 只要接上它，读到的就是同一份。",
  version: "版本",
  sections: [
    {
      h: "这是个什么东西",
      p: [
        "名字很直白：share my memory，把「我的记忆」拿出来分享。",
        "它是一个装在本机的记忆夹。记忆就是普通的 Markdown 文件，用记事本也能打开改；通过 MCP 协议同时给几个 AI 用，换个工具不用从头自我介绍。",
      ],
    },
    {
      h: "为什么会有这个版本",
      p: [
        "底子是开源项目 OpenMyMemo（MyMemoAI/openmymemo，Apache-2.0）。原版做得很扎实，只是面向英文用户：界面和说明是英文，默认推荐的 AI 也多是海外产品，第一次安装还要连海外软件源。",
        "所以我照着国内的习惯把它重做了一遍：界面翻成中文（英文也留着随时切），首启默认走国内镜像，国产 AI 客户端排在前面，交互也重画了。默认情况下，你写下的记忆只存在自己电脑里，不上传云端。",
      ],
    },
    {
      h: "它能帮你省什么事",
      p: [
        "换一个 AI 就得重新交代一遍我是谁、我在做什么，这种事以后不用再干了。",
        "不想把生活和工作上的事交给云端，那就放在自己盘里，断网也能用。",
        "跟 AI 说过的规矩过两天就忘，写在这里一次，接上的 AI 都读得到。",
      ],
    },
    {
      h: "平时怎么用",
      p: [
        "手上同时用好几个 AI 的人：写作一个、办公一个、查资料一个，共用同一套背景和偏好。",
        "写东西的人：把人物设定、文风要求存进来，换模型续写不会跑偏。",
        "在意隐私的人：记忆文件随时能备份、能拷走，也能用别的编辑器直接看。",
      ],
    },
    {
      h: "要不要上云，你自己定",
      p: [
        "默认情况下，记忆只存在这台电脑里：不用注册账号、不上传，断网也能用。只有你自己去开上游的可选云功能，数据才会离开本机；不开，它就一直只在本机。",
        "开了 OpenMyMemo Cloud（让网页版 AI 也能用记忆，需要 MyMemo 的付费方案）：它是中转，不是托管，记忆仍然存在你电脑上。你登录并连接这台电脑后，网页版 AI 读到的内容会经这个服务转发，私密主题默认不对它开放，AI 提的修改也都要你确认；退出登录或断开连接后，就不再经过它。",
        "开了 MyMemo Memory 同步（可选）：会把非私密主题的记忆副本存到 MyMemo 云端，好处是你电脑关机时网页版 AI 也能用；私密主题除非你自己勾选，否则不会上传；随时可以关闭并删除云端副本。云端怎么存、存多久，按 MyMemo 的隐私政策执行。我做的这个中文版本身没有账号和统计，也不收集你的记忆。",
      ],
    },
  ],
  credits: "致谢与署名",
  license: "Apache-2.0 协议",
  upstreamLabel: "上游项目",
  authorLabel: "中文版改造",
  authorNote: "R227BOUT，中文版是我照着国内习惯改的，ShareMyMemo 这名字也是我起的。",
  repo: "GitHub 仓库",
  releases: "下载更新",
  guide: "新手引导",
};

const EN = {
  kicker: "About",
  title: "ShareMyMemo",
  slogan: "One memory, shared by every AI you use.",
  intro: "A local-first memory vault for AI: your preferences, projects and rules stay on your own computer, and WorkBuddy, ZCode, Qoder, Cherry Studio and more all read the same memory.",
  version: "Version",
  sections: [
    {
      h: "What it is",
      p: [
        "ShareMyMemo means what it says: share my memory. The things you tell AI — your habits, your rules, the work you are doing — become one clear memory you own and can take anywhere.",
        "It runs on your own machine: memories are plain Markdown files you can read, edit and back up. Through MCP it serves several AI clients at once, so switching tools never means starting from scratch.",
      ],
    },
    {
      h: "Why it exists",
      p: [
        "The upstream project OpenMyMemo (MyMemoAI/openmymemo, Apache-2.0) is a great piece of work, built for an English and overseas audience: English-first text, overseas AI clients first, overseas download sources on first start.",
        "ShareMyMemo is a Chinese-community adaptation built on top of it by R227BOUT: fully localised Chinese interface with English kept, mainland China mirrors by default on first start, domestic AI clients listed first, a clearer interface and interaction for local users. By default your memories stay on your own computer and are not uploaded.",
      ],
    },
    {
      h: "The problem it solves",
      p: [
        "Your memory is scattered across AI chat windows: switch tools and you explain yourself all over again.",
        "Privacy: preferences and project details needn't live in the cloud — everything stays in one folder on your computer and works offline.",
        "Rules you set get forgotten: write them once and every connected AI can read them.",
      ],
    },
    {
      h: "Where it fits",
      p: [
        "People who use several AI tools — writing, work, study — and want one shared set of preferences.",
        "Writers and creators who want characters, style rules and project notes to survive a tool switch.",
        "Privacy-minded users: memories are plain Markdown you can open, move or back up any time.",
      ],
    },
    {
      h: "Cloud is opt-in — your call",
      p: [
        "By default memories stay on this computer: no account, no upload, and it works offline. Data only leaves your computer if you turn on the upstream's optional cloud features yourself.",
        "OpenMyMemo Cloud (lets web AI apps use your memory; needs a paid MyMemo plan): it is a relay, not hosting — your memory still lives on your computer. Once you sign in and link this computer, what a web app reads passes through the service in transit; private topics are excluded by default and every change waits for your approval. Sign out or unlink and nothing goes through it.",
        "MyMemo Memory sync (optional): keeps a copy of memories outside private topics in MyMemo's cloud, so web apps and MyMemo's AI can use them while your computer is off. Private topics are not uploaded unless you pick them, and you can turn sync off and delete the cloud copy at any time. How the service stores data is governed by MyMemo's privacy policy. This Chinese edition itself has no accounts, no analytics and never collects your memories.",
      ],
    },
  ],
  credits: "Credits",
  license: "Apache-2.0",
  upstreamLabel: "Upstream",
  authorLabel: "Chinese adaptation & rework",
  authorNote: "R227BOUT — I reworked OpenMyMemo for Chinese users and gave this version its name, ShareMyMemo.",
  repo: "GitHub repository",
  releases: "Download updates",
  guide: "Get started",
};

const C = computed(() => (lang.value === "zh-CN" ? ZH : EN));
</script>

<template>
  <div class="mx-auto max-w-[820px] space-y-8 pb-10" data-test="about">
    <header class="space-y-3">
      <p class="text-xs font-semibold tracking-[0.14em] text-accent uppercase">{{ C.kicker }}</p>
      <div class="flex flex-wrap items-center gap-4">
        <img :src="LOGO_URL" alt="" class="size-14 rounded-[14px]" />
        <div>
          <h1 class="text-[30px] leading-tight font-bold tracking-[-0.02em]">{{ C.title }}</h1>
          <p class="mt-1 text-[15px] text-ink-2">{{ C.slogan }}</p>
        </div>
      </div>
      <p class="max-w-[640px] text-[15px] leading-relaxed text-muted">{{ C.intro }}</p>
      <div class="flex flex-wrap gap-2 pt-1">
        <a class="btn btn-sm" :href="REPO" target="_blank" rel="noopener"><AppIcon name="arrowRight" :size="14" />{{ C.repo }}</a>
        <a class="btn btn-primary btn-sm" :href="RELEASES" target="_blank" rel="noopener"><AppIcon name="download" :size="14" />{{ C.releases }}</a>
        <a class="btn btn-quiet btn-sm" href="#/welcome"><AppIcon name="star" :size="14" />{{ C.guide }}</a>
      </div>
    </header>

    <section v-for="(s, i) in C.sections" :key="i" class="card space-y-2.5 p-5">
      <h2 class="text-[16px] font-semibold">{{ s.h }}</h2>
      <p v-for="(p, j) in s.p" :key="j" class="text-[14px] leading-relaxed text-ink-2">{{ p }}</p>
    </section>

    <section class="card space-y-3 p-5">
      <h2 class="text-[16px] font-semibold">{{ C.credits }}</h2>
      <dl class="divide-y divide-sep text-sm">
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
          <dt class="w-40 shrink-0 text-muted">{{ C.upstreamLabel }}</dt>
          <dd class="flex-1">
            <a class="font-medium text-accent hover:text-accent-hover" :href="UPSTREAM" target="_blank" rel="noopener">MyMemoAI / openmymemo</a>
            <span class="ml-2 text-xs text-muted">{{ C.license }}</span>
          </dd>
        </div>
        <div class="flex flex-wrap items-start gap-x-3 gap-y-1 py-2.5">
          <dt class="w-40 shrink-0 text-muted">{{ C.authorLabel }}</dt>
          <dd class="flex-1">
            <span class="font-medium">R227BOUT</span>
            <p class="mt-1 text-xs leading-relaxed text-muted">{{ C.authorNote }}</p>
          </dd>
        </div>
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
          <dt class="w-40 shrink-0 text-muted">{{ C.version }}</dt>
          <dd class="flex-1 font-mono text-xs">v{{ store.state?.version ?? "0.5.2" }}</dd>
        </div>
      </dl>
    </section>
  </div>
</template>
