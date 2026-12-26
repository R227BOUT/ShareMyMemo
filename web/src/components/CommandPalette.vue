<script setup lang="ts">
// ShareMyMemo (2026): global command palette (⌘K / Ctrl+K) — search memories, jump pages, run actions.
import { computed, nextTick, onMounted, ref, watch } from "vue";
import type { IconName } from "../icons";
import { t } from "../i18n";
import { store, topicTitle } from "../store";
import AppIcon from "./AppIcon.vue";

type Item = { id: string; kind: "nav" | "memory" | "action"; label: string; sub?: string; icon: IconName; run: () => void };
const props = defineProps<{ nav: { id: string; label: string; icon: IconName }[] }>();
const emit = defineEmits<{ close: []; newTopic: []; settings: []; quickNote: []; help: [] }>();

const q = ref("");
const active = ref(0);
const input = ref<HTMLInputElement | null>(null);

const items = computed<Item[]>(() => {
  const query = q.value.trim().toLowerCase();
  const match = (s: string) => !query || s.toLowerCase().includes(query);
  const navs: Item[] = props.nav.filter((n) => match(n.label)).map((n) => ({
    id: `nav:${n.id}`, kind: "nav", label: n.label, icon: n.icon,
    run: () => { location.hash = `#/${n.id}`; },
  }));
  const actions: Item[] = [
    { id: "act:quick", kind: "action" as const, label: t("quick.title"), icon: "pencil" as IconName, run: () => emit("quickNote") },
    { id: "act:new", kind: "action" as const, label: t("cmd.newTopic"), icon: "plus" as IconName, run: () => emit("newTopic") },
    { id: "act:set", kind: "action" as const, label: t("set.title"), icon: "sliders" as IconName, run: () => emit("settings") },
    { id: "act:help", kind: "action" as const, label: t("help.title"), icon: "help" as IconName, run: () => emit("help") },
  ].filter((a) => match(a.label));
  const mems: Item[] = store.memories
    .filter((m) => match(m.content) || match(topicTitle(m.topic)))
    .slice(0, query ? 12 : 4)
    .map((m) => ({
      id: `mem:${m.id}`, kind: "memory", label: m.content, sub: topicTitle(m.topic), icon: "search",
      run: () => { location.hash = `#/memories/${encodeURIComponent(m.topic)}`; },
    }));
  return [...navs, ...actions, ...mems];
});
watch(items, () => (active.value = 0));

function run(i: number) {
  const it = items.value[i];
  if (!it) return;
  emit("close");
  it.run();
}
function reveal() {
  nextTick(() => document.getElementById("cmd-active")?.scrollIntoView({ block: "nearest" }));
}
function onKey(e: KeyboardEvent) {
  if (e.key === "Escape") emit("close");
  else if (e.key === "ArrowDown") { e.preventDefault(); active.value = Math.min(active.value + 1, items.value.length - 1); reveal(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); active.value = Math.max(active.value - 1, 0); reveal(); }
  else if (e.key === "Enter") { e.preventDefault(); run(active.value); }
}
onMounted(() => input.value?.focus());
</script>

<template>
  <Teleport to="body">
    <div class="modal-overlay fixed inset-0 z-50 flex items-start justify-center bg-overlay p-4 pt-[12vh] backdrop-blur-[2px]" @click.self="emit('close')">
      <div class="modal-panel w-full max-w-[560px] overflow-hidden rounded-[16px] bg-surface shadow-[0_24px_64px_rgb(0_0_0/0.35),0_0_0_1px_var(--color-ring)]" role="dialog" aria-modal="true" :aria-label="t('cmd.label')">
        <div class="flex items-center gap-2.5 border-b border-sep px-4">
          <AppIcon name="search" :size="17" class="text-muted" />
          <input
            ref="input"
            v-model="q"
            class="h-12 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint"
            :placeholder="t('cmd.placeholder')"
            :aria-label="t('cmd.label')"
            @keydown="onKey"
          />
          <kbd class="kbd">Esc</kbd>
        </div>
        <ul class="max-h-[52vh] overflow-y-auto p-1.5" role="listbox">
          <li v-for="(it, i) in items" :id="i === active ? 'cmd-active' : undefined" :key="it.id" role="option" :aria-selected="i === active">
            <button
              type="button"
              class="flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2 text-left text-[13.5px] transition-colors"
              :class="i === active ? 'bg-fill-strong text-ink' : 'text-ink-2 hover:bg-hover'"
              @mouseenter="active = i"
              @click="run(i)"
            >
              <AppIcon :name="it.icon" :size="16" class="shrink-0" :class="it.kind === 'memory' ? 'text-muted' : 'text-accent'" />
              <span class="min-w-0 flex-1">
                <span class="block truncate" :class="it.kind === 'memory' ? 'font-normal' : 'font-medium'">{{ it.label }}</span>
                <span v-if="it.sub" class="block truncate text-[11.5px] text-muted">{{ it.sub }}</span>
              </span>
              <span v-if="it.kind === 'nav'" class="text-[11px] text-faint">{{ t("cmd.jump") }}</span>
            </button>
          </li>
          <li v-if="!items.length" class="px-3 py-6 text-center text-[13px] text-muted">{{ t("cmd.empty") }}</li>
        </ul>
      </div>
    </div>
  </Teleport>
</template>
