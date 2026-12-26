<script setup lang="ts">
// ShareMyMemo (2026): brand & about page — what this is, why it exists, who made it.
import { computed } from "vue";
import AppIcon from "../components/AppIcon.vue";
import { lang } from "../i18n";
import { store } from "../store";

const REPO = "https://github.com/R227BOUT/ShareMyMemo";
const RELEASES = `${REPO}/releases`;
const UPSTREAM = "https://github.com/MyMemoAI/openmymemo";

const ZH = {
  kicker: "品牌介绍",
  title: "ShareMyMemo",
  slogan: "让每个 AI，都记住同一个你。",
  intro: "本地优先的 AI 记忆库：你的偏好、项目和约定存在自己电脑里，WorkBuddy、智谱 ZCode、Qoder、Cherry Studio 等 AI 工具共用同一份记忆。",
  version: "版本",
  sections: [
    {
      h: "我们是谁",
      p: [
        "品牌名 ShareMyMemo，意思是「分享我的记忆」——把你说过的话、定下的规矩、正在做的事，整理成一份清晰、可带走、由你掌控的记忆，交给每一个在用的 AI。",
        "产品是一个装在本机的 AI 记忆工具：记忆存成普通 Markdown 文件，随时能看能改能备份；通过 MCP 协议同时服务多个 AI 客户端，换工具不用重新自我介绍。",
      ],
    },
    {
      h: "为什么做它",
      p: [
        "上游项目 OpenMyMemo（MyMemoAI/openmymemo，Apache-2.0）做得很出色，但它面向的是英文和海外工具生态：界面与文档以英文为主，默认连接的 AI 客户端偏海外产品，首次安装要访问海外软件源。",
        "ShareMyMemo 是在它之上的中文社区适配版：由 R227BOUT 做二次改造——界面全面中文化并保留中英双语切换，首启默认走国内镜像源，把国产 AI 客户端放在最前面，重做更符合国内使用习惯的界面与交互，同时代码脱敏、不携带任何个人信息。",
      ],
    },
    {
      h: "解决什么痛点",
      p: [
        "记忆散落在各个 AI 的聊天窗口里：换个工具就要重新自我介绍，说过的话带不过去。",
        "担心隐私：偏好、项目、生活信息不想交给云端。ShareMyMemo 全部存在自己电脑的一个文件夹里，离线也能用。",
        "想告诉 AI 的话要重复很多遍，说过的规矩过两天又被忘掉；这里写一次，所有接入的 AI 都能读到。",
      ],
    },
    {
      h: "适合什么场景",
      p: [
        "同时在用几个 AI 工具的人：写作、工作、学习各用一个，共用同一套偏好和背景。",
        "内容创作者和写作者：把人物设定、文风习惯、项目设定沉淀下来，换 AI 续写不跑偏。",
        "注重隐私、希望数据留在本机的用户：记忆文件就是普通 Markdown，随时用编辑器打开、迁移或备份。",
      ],
    },
  ],
  credits: "关于与致谢",
  license: "Apache-2.0 协议",
  upstreamLabel: "上游项目",
  authorLabel: "国内适配与二次改造",
  authorNote: "R227BOUT 是 ShareMyMemo 的国内适配版作者（也可以叫「改造作者」「二次开发者」）；「国内适配版作者」这个说法最准确、也最容易被理解。",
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
        "ShareMyMemo is a Chinese-community adaptation built on top of it by R227BOUT: fully localised Chinese interface with English kept, mainland China mirrors by default on first start, domestic AI clients listed first, a clearer interface and interaction for local users, and no personal information baked into the code.",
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
  ],
  credits: "Credits",
  license: "Apache-2.0",
  upstreamLabel: "Upstream",
  authorLabel: "Chinese adaptation & rework",
  authorNote: "R227BOUT is the author of the Chinese adapted edition (also called the remix author or second developer).",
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
        <img src="/logo.png" alt="" class="size-14 rounded-[14px]" />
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
