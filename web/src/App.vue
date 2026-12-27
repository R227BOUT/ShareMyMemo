<script setup lang="ts">
// Modified by ShareMyMemo (2026): playbook route (lazily loaded) and ShareMyMemo navigation.
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from "vue";
import AppIcon from "./components/AppIcon.vue";
import AppToast from "./components/AppToast.vue";
import CommandPalette from "./components/CommandPalette.vue";
import DesktopSidebar from "./components/DesktopSidebar.vue";
import DropMenu from "./components/DropMenu.vue";
import FeedbackDialog from "./components/FeedbackDialog.vue";
import HelpDialog from "./components/HelpDialog.vue";
import ModalDialog from "./components/ModalDialog.vue";
import NewTopicDialog from "./components/NewTopicDialog.vue";
import PageSkeleton from "./components/PageSkeleton.vue";
import QuickNoteDialog from "./components/QuickNoteDialog.vue";
import SettingsSheet from "./components/SettingsSheet.vue";
import ErrorBoundary from "./components/ErrorBoundary.vue";
import { desktop, onCommand, ui, type Command } from "./desktop";
import type { IconName } from "./icons";
import { t } from "./i18n";
import { LOGO_URL } from "./logo";
import { macKeys } from "./smm";
import { refresh, store, toReview } from "./store";
import AboutView from "./views/AboutView.vue";
import ActivityView from "./views/ActivityView.vue";
import ChangesView from "./views/ChangesView.vue";
import ConnectorsView from "./views/ConnectorsView.vue";
import ContextView from "./views/ContextView.vue";
import DocumentsView from "./views/DocumentsView.vue";
import HomeView from "./views/HomeView.vue";
import ImportView from "./views/ImportView.vue";
import MemoriesDesktopView from "./views/MemoriesDesktopView.vue";
import MemoriesView from "./views/MemoriesView.vue";
import WelcomeView from "./views/WelcomeView.vue";

/** The playbook holds long bilingual prompt texts: load it only when the page is opened. */
const PlaybookView = defineAsyncComponent(() => import("./views/PlaybookView.vue"));

const ROUTES = ["home", "memories", "documents", "changes", "context", "connectors", "playbook", "activity", "import", "welcome", "about"] as const;
type Route = (typeof ROUTES)[number];
/** Old names that links in the wild (MCP results, docs) still use. */
const ALIASES: Record<string, Route> = { review: "changes" };

/** The route in the hash; `null` when there is none yet (`#/` or nothing), which picks a home page. */
function parseHash(): { route: Route | null; param: string | null } {
  const [name, param] = location.hash.replace(/^#\/?/, "").split("/");
  const alias = Object.hasOwn(ALIASES, name) ? ALIASES[name] : null;
  if (alias) history.replaceState(null, "", `#/${alias}${param ? `/${param}` : ""}`);
  const route = alias ?? ((ROUTES as readonly string[]).includes(name) ? (name as Route) : name ? "memories" : null);
  return { route, param: param ? decodeURIComponent(param) : null };
}

const current = ref(parseHash());
const palette = ref(false);
const shortcutsOpen = ref(false);
/** ShareMyMemo (2026): quick-capture dialog (tray item, ⌘⇧N / Ctrl+Shift+N, command palette). */
const quick = ref(false);

/**
 * With no route: the first-run guide while the folder hasn't had it (`onboarded`; "Get started" offers it either
 * way) and nothing waits, otherwise Home, which puts what waits first (product-design.md §18.1).
 */
function settleHome() {
  if (current.value.route !== null || !store.state) return;
  const route: Route = store.state.settings.onboarded === false && toReview.value === 0 ? "welcome" : "home";
  history.replaceState(null, "", `#/${route}`);
  current.value = { route, param: null };
}

const onHash = () => {
  current.value = parseHash();
  settleHome();
};
watch(() => store.state, settleHome);

/** Mac app: menu commands and shortcuts. "New memory" and "find" belong to the Memories screen. */
function onDesktopCommand(cmd: Command) {
  if (cmd === "toggle-sidebar") ui.sidebarHidden = !ui.sidebarHidden;
  else if (cmd === "settings") ui.settingsOpen = true;
  else if (cmd === "feedback") ui.feedbackOpen = true;
  else if (cmd === "quick-note") quick.value = true;
  else {
    ui.request = cmd;
    if (current.value.route !== "memories") location.hash = "#/memories";
  }
}
const newTopic = ref(false);
function openNewTopic(slug: string) {
  newTopic.value = false;
  location.hash = `#/memories/${encodeURIComponent(slug)}`;
}
function onGlobalKey(e: KeyboardEvent) {
  if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
  const k = e.key.toLowerCase();
  if (e.shiftKey && k === "n") {
    // ShareMyMemo (2026): quick capture from anywhere in the app.
    e.preventDefault();
    quick.value = true;
  } else if (!e.shiftKey && k === "k") {
    e.preventDefault();
    palette.value = !palette.value;
  } else if (!e.shiftKey && k === "/") {
    e.preventDefault();
    shortcutsOpen.value = !shortcutsOpen.value;
  } else if (!e.shiftKey && /^[1-9]$/.test(k)) {
    // ShareMyMemo (2026): Ctrl/⌘ + 1..9 jumps straight to the n-th page in the sidebar.
    const item = nav.value[Number(k) - 1];
    if (item) {
      e.preventDefault();
      location.hash = `#/${item.id}`;
    }
  }
}
const KEYS = computed<{ keys: string; labelKey: string }[]>(() => [
  { keys: macKeys ? "⌘K" : "Ctrl+K", labelKey: "keys.palette" },
  { keys: macKeys ? "⌘⇧N" : "Ctrl+Shift+N", labelKey: "keys.quick" },
  { keys: macKeys ? "⌘1 – ⌘9" : "Ctrl+1 – Ctrl+9", labelKey: "keys.pages" },
  { keys: macKeys ? "⌘/" : "Ctrl+/", labelKey: "keys.help" },
  { keys: macKeys ? "⌘," : "Ctrl+,", labelKey: "keys.settings" },
  { keys: macKeys ? "⌘ + Enter" : "Ctrl + Enter", labelKey: "keys.preview" },
  { keys: "Esc", labelKey: "keys.esc" },
]);
let stopCommands: (() => void) | undefined;

let timer: number | undefined;
onMounted(async () => {
  window.addEventListener("hashchange", onHash);
  window.addEventListener("keydown", onGlobalKey);
  if (desktop) stopCommands = onCommand(onDesktopCommand);
  await refresh();
  // AI apps and the user's editor change the vault behind our back; keep the panel fresh.
  timer = window.setInterval(() => {
    if (document.visibilityState === "visible") refresh();
  }, 4000);
});
onBeforeUnmount(() => {
  window.removeEventListener("hashchange", onHash);
  window.removeEventListener("keydown", onGlobalKey);
  stopCommands?.();
  window.clearInterval(timer);
});

type NavItem = { id: Route; label: string; icon: IconName; badge?: number | null; alert?: boolean };

const nav = computed<NavItem[]>(() => [
  // "Get started" until the first-run guide is finished or skipped.
  // ShareMyMemo (2026): the guide only takes a sidebar slot while the vault is brand new.
  ...(store.state?.settings.onboarded === false && !(store.state?.counts.active) ? [{ id: "welcome", label: t("onb.nav"), icon: "star" } as const] : []),
  { id: "home", label: t("nav.home"), icon: "shield" },
  { id: "memories", label: t("nav.memories"), icon: "memories", badge: store.state?.counts.active || null },
  { id: "changes", label: t("nav.changes"), icon: "changes", badge: toReview.value || null, alert: toReview.value > 0 },
  { id: "documents", label: t("nav.documents"), icon: "file", badge: store.state?.documents?.length || null },
  { id: "context", label: t("nav.context"), icon: "eye" },
  { id: "connectors", label: t("nav.connectors"), icon: "plug", badge: store.connectors.length || null },
  { id: "playbook", label: t("nav.playbook"), icon: "chat" },
  { id: "import", label: t("nav.import"), icon: "download" },
  { id: "activity", label: t("nav.activity"), icon: "clock" },
]);

/** Phones: three tabs, and the rest behind "More". */
const TABS: Route[] = ["home", "memories", "changes"];
const tabs = computed(() => nav.value.filter((n) => TABS.includes(n.id)));
const moreItems = computed(() => nav.value.filter((n) => !TABS.includes(n.id)));
const moreActive = computed(() => moreItems.value.some((n) => n.id === current.value.route));
</script>

<template>
  <!-- ShareMyMemo (2026): a render error inside a page shows this fallback instead of a blank window -->
  <ErrorBoundary>
  <!-- the Mac app (desktop.ts): sidebar, then a toolbar and the page; the window's buttons sit top left -->
  <div v-if="desktop" class="flex h-screen overflow-hidden">
    <DesktopSidebar
      v-if="!ui.sidebarHidden"
      :nav="nav"
      :route="current.route"
      :topic="current.route === 'memories' ? current.param : null"
      @new-topic="newTopic = true"
      @open-palette="palette = true"
    />
    <div class="flex min-w-0 flex-1 flex-col">
      <template v-if="!store.state">
        <div class="h-[52px] shrink-0" data-tauri-drag-region />
        <div class="mx-auto w-full max-w-[880px] px-8 pt-6">
          <PageSkeleton />
        </div>
      </template>
      <MemoriesDesktopView v-else-if="current.route === 'memories'" :initial-topic="current.param" class="min-h-0 flex-1" />
      <template v-else>
        <div id="desktop-toolbar" class="contents" />
        <main class="min-h-0 flex-1 overflow-y-auto bg-ground">
          <div class="mx-auto w-full max-w-[880px] px-8 pt-6 pb-12">
            <HomeView v-if="current.route === 'home'" />
            <DocumentsView v-else-if="current.route === 'documents'" :initial-slug="current.param" />
            <ChangesView v-else-if="current.route === 'changes'" :initial-tab="current.param" />
            <ContextView v-else-if="current.route === 'context'" :initial-connector="current.param" />
            <ConnectorsView v-else-if="current.route === 'connectors'" :initial-connector="current.param" />
            <PlaybookView v-else-if="current.route === 'playbook'" />
            <ActivityView v-else-if="current.route === 'activity'" />
            <ImportView v-else-if="current.route === 'import'" />
            <WelcomeView v-else-if="current.route === 'welcome'" :initial-step="current.param" />
            <AboutView v-else-if="current.route === 'about'" />
          </div>
        </main>
      </template>
    </div>

    <div
      v-if="store.offline"
      role="alert"
      class="notice notice-danger fixed bottom-4 left-1/2 z-40 w-[min(560px,90vw)] -translate-x-1/2 bg-surface shadow-lg"
    >
      <AppIcon name="warning" />{{ t("mac.offline") }}
    </div>
    <NewTopicDialog
      v-if="newTopic"
      @close="newTopic = false"
      @created="openNewTopic"
    />
    <SettingsSheet v-if="ui.settingsOpen" @close="ui.settingsOpen = false" />
    <HelpDialog v-if="ui.helpOpen" @close="ui.helpOpen = false" />
    <HelpDialog v-if="ui.helpOpen" @close="ui.helpOpen = false" />
    <FeedbackDialog v-if="ui.feedbackOpen" @close="ui.feedbackOpen = false" />
    <QuickNoteDialog v-if="quick" @close="quick = false" />
    <CommandPalette
      v-if="palette"
      :nav="nav"
      @close="palette = false"
      @new-topic="newTopic = true"
      @settings="ui.settingsOpen = true"
      @quick-note="quick = true"
      @help="ui.helpOpen = true"
    />
    <ModalDialog v-if="shortcutsOpen" :title="t('keys.title')" @close="shortcutsOpen = false">
      <ul class="divide-y divide-sep text-sm">
        <li v-for="k in KEYS" :key="k.labelKey" class="flex items-center justify-between gap-3 py-2.5">
          <span>{{ t(k.labelKey) }}</span>
          <kbd class="kbd shrink-0">{{ k.keys }}</kbd>
        </li>
      </ul>
    </ModalDialog>
    <AppToast />
  </div>

  <div v-else class="min-h-screen md:flex">
    <!-- desktop: the sidebar; MemoriesView teleports its topics into #sidebar-extra -->
    <aside class="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col gap-5 overflow-y-auto px-3.5 pt-5 pb-6 md:flex">
      <a href="#/home" class="flex items-center gap-2.5 px-2.5 text-base font-semibold tracking-[-0.01em]">
        <img :src="LOGO_URL" alt="" class="size-7 rounded-lg" />
        ShareMyMemo
      </a>
      <button
        type="button"
        class="flex min-h-9 w-full items-center gap-2 rounded-[9px] px-2.5 text-left text-[13px] text-muted shadow-[0_0_0_1px_var(--color-ring)] transition-colors hover:bg-hover hover:text-ink"
        data-test="open-palette"
        @click="palette = true"
      >
        <AppIcon name="search" :size="15" />
        <span class="flex-1">{{ t("cmd.placeholderShort") }}</span>
        <kbd class="kbd">{{ macKeys ? "⌘K" : "Ctrl K" }}</kbd>
      </button>
      <nav :aria-label="t('nav.sections')" class="flex flex-col gap-0.5">
        <a
          v-for="item in nav"
          :key="item.id"
          :href="`#/${item.id}`"
          class="flex min-h-9 items-center gap-2.5 rounded-[9px] px-2.5 text-[15px] transition-colors"
          :class="current.route === item.id ? 'bg-fill-strong font-semibold' : 'hover:bg-fill'"
          :aria-current="current.route === item.id ? 'page' : undefined"
        >
          <AppIcon :name="item.icon" :size="18" class="text-accent" />
          <span class="flex-1">{{ item.label }}</span>
          <span v-if="item.badge && item.alert" class="badge">{{ item.badge }}</span>
          <span v-else-if="item.badge" class="text-[13px] text-muted tabular-nums">{{ item.badge }}</span>
        </a>
      </nav>
      <div id="sidebar-extra" class="contents" />
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <div v-if="store.offline" class="notice notice-danger m-4 mb-0 md:mx-10 md:mt-6">
        <AppIcon name="warning" />{{ t("app.offline") }}
      </div>

      <main class="mx-auto w-full max-w-[960px] flex-1 px-4 pt-6 pb-28 sm:px-6 md:px-10 md:pt-8 md:pb-10">
        <PageSkeleton v-if="!store.state" />
        <template v-else>
          <HomeView v-if="current.route === 'home'" />
          <MemoriesView v-else-if="current.route === 'memories'" :initial-topic="current.param" />
          <DocumentsView v-else-if="current.route === 'documents'" :initial-slug="current.param" />
          <ChangesView v-else-if="current.route === 'changes'" :initial-tab="current.param" />
          <ContextView v-else-if="current.route === 'context'" :initial-connector="current.param" />
          <ConnectorsView v-else-if="current.route === 'connectors'" :initial-connector="current.param" />
          <PlaybookView v-else-if="current.route === 'playbook'" />
          <ActivityView v-else-if="current.route === 'activity'" />
          <ImportView v-else-if="current.route === 'import'" />
          <WelcomeView v-else-if="current.route === 'welcome'" :initial-step="current.param" />
          <AboutView v-else-if="current.route === 'about'" />
        </template>

        <footer class="mx-auto mt-12 max-w-[820px] text-xs text-muted">
          {{ t("app.tagline") }} · <span class="font-mono break-all">{{ store.state?.vault }}</span> · v{{ store.state?.version }}
          · <a href="#/welcome" class="underline-offset-2 hover:underline">{{ t("app.guide") }}</a>
          · <button type="button" class="underline-offset-2 hover:underline" data-test="open-help" @click="ui.helpOpen = true">
            {{ t("help.title") }}
          </button>
          · <button type="button" class="underline-offset-2 hover:underline" data-test="feedback" @click="ui.feedbackOpen = true">
            {{ t("fb.send") }}
          </button>
        </footer>
      </main>
    </div>

    <!-- phones: a tab bar -->
    <nav
      :aria-label="t('nav.sections')"
      class="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-sep bg-surface/90 px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),0.5rem)] backdrop-blur-xl md:hidden"
    >
      <a
        v-for="item in tabs"
        :key="item.id"
        :href="`#/${item.id}`"
        class="relative flex min-h-11 flex-col items-center justify-center gap-0.5 text-[11px] font-medium"
        :class="current.route === item.id ? 'text-accent' : 'text-muted'"
        :aria-current="current.route === item.id ? 'page' : undefined"
      >
        <AppIcon :name="item.icon" :size="24" />
        {{ item.id === "context" ? t("nav.contextShort") : item.label }}
        <span v-if="item.alert && item.badge" class="badge absolute top-0 left-1/2 ml-2">{{ item.badge }}</span>
      </a>
      <DropMenu
        :label="t('nav.more')"
        up
        width="w-60"
        button-class="flex min-h-11 w-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium"
        :class="moreActive ? 'text-accent' : 'text-muted'"
      >
        <template #button><AppIcon name="grid" :size="24" />{{ t("nav.more") }}</template>
        <a
          v-for="item in moreItems"
          :key="item.id"
          :href="`#/${item.id}`"
          class="menu-item min-h-11 text-[15px] text-ink"
          role="menuitem"
        >
          <AppIcon :name="item.icon" :size="18" class="text-accent" />
          <span class="flex-1">{{ item.label }}</span>
          <span v-if="item.badge" class="text-[13px] text-muted tabular-nums">{{ item.badge }}</span>
        </a>
      </DropMenu>
    </nav>

    <FeedbackDialog v-if="ui.feedbackOpen" @close="ui.feedbackOpen = false" />
    <QuickNoteDialog v-if="quick" @close="quick = false" />
    <CommandPalette
      v-if="palette"
      :nav="nav"
      @close="palette = false"
      @new-topic="newTopic = true"
      @settings="ui.settingsOpen = true"
      @quick-note="quick = true"
      @help="ui.helpOpen = true"
    />
    <ModalDialog v-if="shortcutsOpen" :title="t('keys.title')" @close="shortcutsOpen = false">
      <ul class="divide-y divide-sep text-sm">
        <li v-for="k in KEYS" :key="k.labelKey" class="flex items-center justify-between gap-3 py-2.5">
          <span>{{ t(k.labelKey) }}</span>
          <kbd class="kbd shrink-0">{{ k.keys }}</kbd>
        </li>
      </ul>
    </ModalDialog>
    <AppToast />
  </div>
  </ErrorBoundary>
</template>
