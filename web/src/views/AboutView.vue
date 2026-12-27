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
  slogan: "一份记忆，接上你手头的每一个 AI。",
  intro: "你的偏好、正在做的事、定过的规矩，写进本机的一个文件夹；接上的 AI 读到的都是同一份，改了什么你都看得见。",
  version: "版本",
  sections: [
    {
      h: "它是什么",
      p: [
        "一个装在本机的记忆文件夹。里面是普通的 Markdown 文本，记事本就能打开；通过 MCP 同时给几个 AI 读，换工具不用从头自我介绍。",
        "它自己不带模型：读记忆、写记忆、判断改没改对，靠的都是你已经接上的 AI 应用本身。不额外接大模型，也就没有按 token 计费的账单——这是它和大多数「AI 记忆」产品的根本区别。",
      ],
    },
    {
      h: "为什么有这个版本",
      p: [
        "底子是开源项目 OpenMyMemo（MyMemoAI/openmymemo，Apache-2.0），原版做得扎实，但面向英文用户：界面英文、推荐的 AI 多是海外产品、首次安装还要连海外软件源。",
        "这个版本照国内的使用习惯重做：界面中文（英文保留可切），首启走国内镜像，WorkBuddy、豆包工作、ZCode、Qoder 这些国产客户端排在前面。默认情况下，记忆只存在你这台电脑上。",
      ],
    },
    {
      h: "省掉什么事",
      p: [
        "换一个 AI 就重新交代一遍「我是谁、我在做什么」——这件事以后不用再做。",
        "和 AI 说过的规矩过两天就忘：写进来一次，接上的 AI 都读得到。",
        "不想把生活和工作的事交给云端：放在自己盘里，断网照样用。",
      ],
    },
    {
      h: "适合谁",
      p: [
        "同时用好几个 AI 的人：写作一个、办公一个、查资料一个，共用同一份背景和偏好。",
        "写东西的人：人物设定、文风要求存进来，换模型续写不跑偏。",
        "在意隐私的人：记忆是纯文本，随时能备份、能拷走、能用别的编辑器直接看。",
      ],
    },
    {
      h: "要不要上云，你自己定",
      p: [
        "默认记忆只存在这台电脑里：不用注册账号、不上传，断网能用。只有你主动去开上游的可选云功能，数据才会离开本机。",
        "OpenMyMemo Cloud（让网页版 AI 也能用记忆，需 MyMemo 付费方案）：它是中转，不是托管，记忆仍在你的电脑上。登录并绑定这台电脑后，网页版 AI 读到的内容经它转发，私密主题默认不开放，AI 的修改都要你确认；退出登录即断开。",
        "MyMemo Memory 同步（可选）：把非私密主题的记忆副本存到 MyMemo 云端，电脑关机时网页版 AI 也能用；私密主题不勾选就不上传，随时可关可删。云端怎么存，按 MyMemo 的隐私政策。这个中文版本身没有账号、没有统计，不收集你的记忆。",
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
  intro: "Your preferences, projects and rules live in one folder on your computer; every AI you connect reads the same memory, and you see every change it makes.",
  version: "Version",
  sections: [
    {
      h: "What it is",
      p: [
        "A memory folder on your own machine. The memories are plain Markdown files — Notepad can open them — served over MCP to several AI clients at once, so switching tools never means starting from scratch.",
        "It brings no model of its own: reading, writing and reviewing memory is done by the AI apps you already use. No extra LLM to hook up, and no per-token bill — the main difference from most \"AI memory\" products.",
      ],
    },
    {
      h: "Why this edition exists",
      p: [
        "The upstream project OpenMyMemo (MyMemoAI/openmymemo, Apache-2.0) is solid work, but built for an English-speaking audience: English-first text, overseas AI clients, overseas download sources on first start.",
        "ShareMyMemo reworks it for users in mainland China: a Chinese interface (English stays, switchable), China mirrors on first start, and domestic clients — WorkBuddy, Doubao Work, ZCode, Qoder — listed first. By default your memories stay on this computer.",
      ],
    },
    {
      h: "What it saves you",
      p: [
        "No more re-introducing yourself — who you are, what you're working on — every time you switch AI tools.",
        "Rules you tell an AI get forgotten in days: write them here once and every connected AI reads them.",
        "Private matters needn't live in the cloud: they sit on your own drive and work offline.",
      ],
    },
    {
      h: "Who it fits",
      p: [
        "People running several AI tools — writing, work, research — on one shared set of background and preferences.",
        "Writers and creators: store character sheets and style rules, and a model switch won't derail the story.",
        "Privacy-minded users: plain text you can back up, copy out, or open in any editor.",
      ],
    },
    {
      h: "Cloud is opt-in — your call",
      p: [
        "By default memories stay on this computer: no account, no upload, works offline. Data leaves only if you turn on the upstream's optional cloud features yourself.",
        "OpenMyMemo Cloud (lets web AI apps use your memory; needs a paid MyMemo plan): a relay, not hosting — the memory still lives on your computer. Private topics are excluded by default and every change waits for your approval; sign out to disconnect.",
        "MyMemo Memory sync (optional): keeps a copy of non-private topics in MyMemo's cloud so web apps work while your computer is off; private topics aren't uploaded unless you pick them, and you can turn it off and delete the copy any time. This edition itself has no accounts, no analytics, and never collects your memories.",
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
