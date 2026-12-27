<script setup lang="ts">
// Modified by ShareMyMemo (2026): display-layer group titles (zh-CN/en).
import { computed, onMounted, reactive, ref, watch } from "vue";
import { native, shell, ui } from "../desktop";
import type { IconName } from "../icons";
import { groupTitle, t, tn } from "../i18n";
import { LOGO_URL } from "../logo";
import { macKeys } from "../smm";
import { isDark, loadAppearance, toggleAppearance } from "../theme";
import { freshTopics, store, toast, topicsBySlug, topicTitle, waitingTopics } from "../store";
import AppIcon from "./AppIcon.vue";

/** The Mac app's sidebar: sections, topics by group, and whether the local server is running. */
type NavItem = { id: string; label: string; icon: IconName; badge?: number | null; alert?: boolean };
const props = defineProps<{ nav: NavItem[]; route: string | null; topic: string | null }>();
const emit = defineEmits<{ newTopic: []; openPalette: [] }>();

/** Collapsed groups, remembered in this browser only. */
const KEY = "openmymemo.collapsed";
const collapsed = reactive(new Set<string>(read()));
function read(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}
watch(collapsed, (v) => {
  try {
    localStorage.setItem(KEY, JSON.stringify([...v]));
  } catch {
    /* private window: not remembered */
  }
});
const toggle = (id: string) => (collapsed.has(id) ? collapsed.delete(id) : collapsed.add(id));
/** ShareMyMemo (2026): the four nav sections can also be folded (remembered in this browser only). */
const NKEY = "sharemymemo.navCollapsed";
const navCollapsed = reactive(new Set<string>(readKey(NKEY)));
function readKey(key: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]");
  } catch {
    return [];
  }
}
watch(navCollapsed, (v) => {
  try {
    localStorage.setItem(NKEY, JSON.stringify([...v]));
  } catch {
    /* private window: not remembered */
  }
});
const toggleNav = (id: string) => (navCollapsed.has(id) ? navCollapsed.delete(id) : navCollapsed.add(id));
const groupCount = (slugs: string[]) => slugs.reduce((n, s) => n + (topicsBySlug.value[s]?.count ?? 0), 0);

/** ShareMyMemo (2026): three plain nav sections — memories & content / AI connections / more. */
const NAV_GROUPS: { id: string; labelKey: string; ids: string[] }[] = [
  { id: "memory", labelKey: "nav.g.common", ids: ["welcome", "home", "memories", "changes", "documents", "context"] },
  { id: "connect", labelKey: "nav.g.connect", ids: ["connectors", "playbook", "import"] },
  { id: "more", labelKey: "nav.g.more", ids: ["activity"] },
];

onMounted(loadAppearance);

/** ShareMyMemo (2026): check for updates straight from the sidebar (same action as the Help dialog).
 *  The arrow spins while the check runs and the button can't be clicked twice: without that, a click looked
 *  like nothing happened until the dialog appeared a few seconds later. */
const checkingUpdate = ref(false);
async function quickUpdate() {
  if (checkingUpdate.value) return;
  checkingUpdate.value = true;
  try {
    const res: unknown = await shell.checkForUpdates();
    if (res === false) toast(t("desk.upToDate"));
  } catch (e) {
    toast(e instanceof Error ? e.message : String(e), "error");
  } finally {
    checkingUpdate.value = false;
  }
}
const navGroups = computed(() =>
  NAV_GROUPS.map((g) => ({ id: g.id, label: t(g.labelKey), items: g.ids.map((id) => props.nav.find((n) => n.id === id)).filter((n): n is NavItem => !!n) }))
    .filter((g) => g.items.length > 0),
);
const onMemories = () => props.route === "memories";
/** Windows has no macOS traffic lights, so the top strip can carry the brand mark instead of sitting empty. */
const isWindows = computed(() => typeof navigator !== "undefined" && /Windows/i.test(navigator.userAgent));
const row = (on: boolean, muted = false) => [
  "flex min-h-[26px] items-center justify-between gap-2 rounded-md px-2 text-[13px] transition-colors",
  on ? "bg-sidebar-on font-semibold" : muted ? "text-muted hover:text-ink-2" : "hover:bg-hover",
];
</script>

<template>
  <aside class="flex h-full w-[232px] shrink-0 flex-col border-r border-sep bg-sidebar px-2.5 pb-3" data-chrome>
    <!-- the window's own close / minimise / zoom buttons sit at the left of this strip -->
    <div class="flex shrink-0 items-center justify-end" :class="isWindows ? 'h-[38px]' : 'h-[52px]'" data-tauri-drag-region>
      <button
        type="button"
        class="btn btn-ghost btn-icon text-ink-2"
        :aria-label="t('mac.hideSidebar')"
        :title="macKeys ? `${t('mac.hideSidebar')} ⌃⌘S` : t('mac.hideSidebar')"
        @click="ui.sidebarHidden = true"
      >
        <AppIcon name="sidebar" :size="18" />
      </button>
    </div>

    <a
      v-if="isWindows"
      href="#/home"
      class="mb-2 flex shrink-0 items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] font-semibold tracking-[-0.01em] text-ink transition-colors hover:bg-hover"
      data-test="sidebar-brand"
    >
      <img :src="LOGO_URL" alt="" class="size-5 rounded-[6px]" />
      ShareMyMemo
    </a>

    <div class="-mx-2.5 min-h-0 flex-1 overflow-y-auto px-2.5">
      <!-- ShareMyMemo (2026): command palette entry (⌘K / Ctrl+K) -->
      <button
        type="button"
        class="mb-2 flex min-h-8 w-full items-center gap-2 rounded-lg px-2 text-left text-xs text-muted shadow-[0_0_0_1px_var(--color-ring)] transition-colors hover:bg-hover hover:text-ink"
        data-test="open-palette"
        @click="emit('openPalette')"
      >
        <AppIcon name="search" :size="14" />
        <span class="flex-1">{{ t("cmd.placeholderShort") }}</span>
        <kbd class="kbd">{{ macKeys ? "⌘K" : "Ctrl K" }}</kbd>
      </button>
      <nav :aria-label="t('nav.sections')" class="flex flex-col gap-px">
        <template v-for="g in navGroups" :key="g.id">
          <button
            type="button"
            class="mt-2.5 mb-0.5 flex min-h-5 w-full items-center gap-1 rounded-md px-2 text-left text-[11px] font-semibold tracking-[0.04em] text-faint transition-colors first:mt-0 hover:text-ink-2"
            :aria-expanded="!navCollapsed.has(g.id)"
            @click="toggleNav(g.id)"
          >
            <AppIcon :name="navCollapsed.has(g.id) ? 'chevronRight' : 'chevronDown'" :size="9" class="stroke-[3]" />
            <span class="flex-1">{{ g.label }}</span>
          </button>
          <template v-if="!navCollapsed.has(g.id)">
          <a
            v-for="item in g.items"
            :key="item.id"
            :href="`#/${item.id}`"
            class="flex min-h-7 items-center gap-2 rounded-md px-2 text-[13px] transition-colors"
            :class="route === item.id ? ['font-semibold', item.id === 'memories' ? '' : 'bg-sidebar-on'] : ''"
            :aria-current="route === item.id ? 'page' : undefined"
          >
            <AppIcon :name="item.icon" class="text-accent" />
            <span class="flex-1">{{ item.label }}</span>
            <span v-if="item.badge && item.alert" class="badge min-h-[18px] text-[11px]">{{ item.badge }}</span>
            <span v-else-if="item.badge" class="text-xs font-normal text-ink-2 tabular-nums">{{ item.badge }}</span>
          </a>
          </template>
        </template>
      </nav>

      <nav :aria-label="t('mem.topics')" class="mt-3.5 flex flex-col gap-1.5">
        <a href="#/memories" :class="row(onMemories() && !topic)" :aria-current="onMemories() && !topic ? 'true' : undefined">
          <span>{{ t("mac.allMemories") }}</span>
          <span class="text-xs font-normal text-ink-2 tabular-nums">{{ store.state?.counts.active }}</span>
        </a>

        <div v-for="g in store.state?.groups" :key="g.id" class="flex flex-col gap-px">
          <button
            type="button"
            class="flex min-h-6 w-full items-center gap-1 rounded-md px-2 text-left text-[11px] font-semibold text-ink-2 transition-colors hover:bg-hover hover:text-ink"
            :aria-expanded="!collapsed.has(g.id)"
            @click="toggle(g.id)"
          >
            <AppIcon :name="collapsed.has(g.id) ? 'chevronRight' : 'chevronDown'" :size="10" class="stroke-[3]" />
            <span class="flex-1">{{ groupTitle(g) }}</span>
            <span v-if="collapsed.has(g.id)" class="font-normal tabular-nums">{{ groupCount(g.topics) || "" }}</span>
          </button>
          <template v-if="!collapsed.has(g.id)">
            <a
              v-for="slug in g.topics"
              :key="slug"
              :href="`#/memories/${encodeURIComponent(slug)}`"
              :class="row(onMemories() && topic === slug, !topicsBySlug[slug]?.count)"
              :aria-current="onMemories() && topic === slug ? 'true' : undefined"
            >
              <span class="flex min-w-0 items-center gap-1.5">
                <AppIcon v-if="topicsBySlug[slug]?.private" name="lock" :size="12" class="text-ink-2" />
                <span class="truncate">{{ topicTitle(slug) }}</span>
              </span>
              <span class="flex items-center gap-1.5 text-xs font-normal text-ink-2 tabular-nums">
                <span v-if="waitingTopics.has(slug)" class="dot bg-wait" />
                <span v-if="freshTopics.has(slug)" class="dot bg-accent" />
                {{ topicsBySlug[slug]?.count || "" }}
              </span>
            </a>
          </template>
        </div>

        <button
          type="button"
          class="mt-0.5 flex min-h-8 w-full items-center gap-2 rounded-md px-2 text-left text-[13px] font-medium text-ink-2 transition-colors hover:bg-hover hover:text-ink"
          data-test="new-topic"
          @click="emit('newTopic')"
        >
          <AppIcon name="plus" :size="14" class="text-accent" />{{ t("mem.newTopic") }}
        </button>
      </nav>
    </div>

    <div class="space-y-1.5 pt-3">
      <div class="flex items-center gap-2.5 rounded-[10px] bg-surface/65 px-3 py-2 shadow-[0_0_0_1px_var(--color-ring)]">
        <span
          class="size-2 shrink-0 rounded-full"
          :class="store.offline || !store.state ? 'bg-faint' : 'bg-accent shadow-[0_0_0_3px_var(--color-accent-soft)]'"
          aria-hidden="true"
        />
        <span class="flex min-w-0 flex-1 flex-col leading-tight" role="status">
          <span class="text-xs font-semibold">{{ store.offline || !store.state ? t("mac.starting") : t("mac.running") }}</span>
          <span class="truncate text-[11px] text-ink-2">
            {{ store.connectors.length ? tn("mac.connected", store.connectors.length) : t("mac.noApps") }}
          </span>
        </span>
      </div>
      <!-- ShareMyMemo (2026): theme toggle, update check, help and settings are one click away -->
      <div class="flex items-center gap-0.5">
        <button
          type="button"
          class="btn btn-ghost btn-icon text-ink-2"
          data-test="theme-toggle"
          :title="isDark ? t('theme.toLight') : t('theme.toDark')"
          :aria-label="isDark ? t('theme.toLight') : t('theme.toDark')"
          @click="toggleAppearance"
        >
          <AppIcon :name="isDark ? 'sun' : 'moon'" :size="15" />
        </button>
        <button
          v-if="native"
          type="button"
          class="btn btn-ghost btn-icon text-ink-2"
          data-test="quick-update"
          :title="checkingUpdate ? t('desk.checking') : t('set.checkNow')"
          :aria-label="checkingUpdate ? t('desk.checking') : t('set.checkNow')"
          :aria-busy="checkingUpdate"
          :disabled="checkingUpdate"
          @click="quickUpdate"
        >
          <AppIcon name="refresh" :size="15" :class="checkingUpdate ? 'spin' : ''" />
        </button>
        <button
          type="button"
          class="btn btn-ghost btn-icon text-ink-2"
          data-test="open-help"
          :title="t('help.title')"
          :aria-label="t('help.title')"
          @click="ui.helpOpen = true"
        >
          <AppIcon name="help" :size="15" />
        </button>
        <button
          type="button"
          class="btn btn-ghost btn-sm ml-auto gap-1.5 px-2 text-[12px] font-medium text-ink-2"
          data-test="open-settings"
          :title="macKeys ? `${t('set.title')} ⌘,` : `${t('set.title')} Ctrl+,`"
          @click="ui.settingsOpen = true"
        >
          <AppIcon name="gear" :size="14" /><span>{{ t("set.title") }}</span>
        </button>
      </div>
    </div>
  </aside>
</template>
