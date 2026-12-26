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
        "所以我做了这个中文版：界面翻成中文（英文也留着随时切），首启默认走国内镜像，国产 AI 客户端排在前面，照着国内用户的习惯把界面重画了一遍。代码里没有塞任何人的个人信息。",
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
  ],
  credits: "致谢与署名",
  license: "Apache-2.0 协议",
  upstreamLabel: "上游项目",
  authorLabel: "中文版改造",
  authorNote: "我是 R227BOUT。上游是 OpenMyMemo，我做了它的国内适配版，并给这个中文版起名 ShareMyMemo。",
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
  authorNote: "I'm R227BOUT. The upstream project is OpenMyMemo; I made this China-adapted edition and named it ShareMyMemo.",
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
