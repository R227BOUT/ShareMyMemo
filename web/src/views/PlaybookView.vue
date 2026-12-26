<script setup lang="ts">
// Modified by ShareMyMemo (2026): new page: built-in playbook (scenario prompts, zh-CN/en).
import { computed, onBeforeUnmount, ref } from "vue";
import AppIcon from "../components/AppIcon.vue";
import PageHeader from "../components/PageHeader.vue";
import { lang, t } from "../i18n";
import { PLAYBOOK, type PlaybookItem } from "../locales/playbook";
import { copy } from "../store";

/**
 * Playbook: ready-to-copy prompts for handing a project between AIs, recalling decisions, fixing memories and
 * checking an AI's answer. The text lives in locales/playbook.ts and follows the active interface language.
 */
const book = computed(() => PLAYBOOK[lang.value]);
const group = ref<string>("all");
const q = ref("");

const matches = (it: PlaybookItem, term: string): boolean => {
  if (!term) return true;
  const hay = [it.title, it.when, it.prompt, it.again ?? "", it.expect, it.tip ?? ""].join("\n").toLowerCase();
  return hay.includes(term);
};

const groups = computed(() => {
  const term = q.value.trim().toLowerCase();
  return book.value.groups
    .filter((g) => group.value === "all" || g.id === group.value)
    .map((g) => ({ ...g, items: g.items.filter((it) => matches(it, term)) }))
    .filter((g) => g.items.length > 0);
});

const shown = computed(() => groups.value.reduce((n, g) => n + g.items.length, 0));

/** Brief inline confirmation on the button that was just used, in addition to the global toast. */
const copied = ref<string | null>(null);
let copiedTimer: number | undefined;
async function copyItem(text: string, key: string) {
  await copy(text);
  copied.value = key;
  window.clearTimeout(copiedTimer);
  copiedTimer = window.setTimeout(() => (copied.value = null), 1800);
}
onBeforeUnmount(() => window.clearTimeout(copiedTimer));
</script>

<template>
  <div class="mx-auto max-w-[880px] space-y-5">
    <PageHeader :title="t('nav.playbook')" :subtitle="t('pb.subtitle')" />

    <!-- Three small habits -->
    <section class="card space-y-3 px-5 py-4">
      <h2 class="text-sm font-semibold">{{ book.intro.title }}</h2>
      <ol class="list-decimal space-y-1.5 pl-5 text-[13px] leading-relaxed text-ink-2">
        <li v-for="(h, i) in book.intro.habits" :key="i">{{ h }}</li>
      </ol>
      <p class="notice bg-fill text-ink-2">
        <AppIcon name="info" :size="15" class="shrink-0 text-accent" />
        <span>{{ book.intro.note }}</span>
      </p>
    </section>

    <!-- Group filter + search -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="seg w-fit" role="radiogroup" :aria-label="t('pb.groupsLabel')">
        <button
          type="button"
          class="seg-item"
          :class="{ 'is-on': group === 'all' }"
          role="radio"
          :aria-checked="group === 'all'"
          data-test="group-all"
          @click="group = 'all'"
        >
          {{ t("pb.all") }}
        </button>
        <button
          v-for="g in book.groups"
          :key="g.id"
          type="button"
          class="seg-item"
          :class="{ 'is-on': group === g.id }"
          role="radio"
          :aria-checked="group === g.id"
          :data-test="`group-${g.id}`"
          @click="group = g.id"
        >
          {{ g.title }}
        </button>
      </div>
      <label class="relative w-full sm:w-64">
        <AppIcon name="search" :size="15" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
        <input v-model="q" type="search" class="input w-full pl-9" :placeholder="t('pb.search')" :aria-label="t('pb.searchLabel')" />
      </label>
    </div>

    <p v-if="!groups.length" class="card px-6 py-14 text-center text-sm text-muted">{{ t("pb.empty") }}</p>

    <template v-else>
      <p class="text-xs text-muted">{{ t("pb.count", { n: shown }) }}</p>

      <section v-for="g in groups" :key="g.id" class="space-y-3">
        <div class="space-y-0.5 px-1">
          <h2 class="text-base font-semibold">{{ g.title }}</h2>
          <p class="text-[13px] text-muted">{{ g.hint }}</p>
        </div>

        <article v-for="it in g.items" :key="it.id" class="card space-y-3 px-5 py-4" data-test="scenario" :data-id="it.id">
          <h3 class="text-sm font-semibold">{{ it.title }}</h3>
          <p class="text-[13px] leading-relaxed text-ink-2">
            <span class="font-medium text-ink">{{ t("pb.when") }}：</span>{{ it.when }}
          </p>

          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="label">{{ t("pb.copyPrompt") }}</span>
              <button type="button" class="btn btn-sm" data-test="copy-prompt" @click="copyItem(it.prompt, `prompt-${it.id}`)">
                <AppIcon :name="copied === `prompt-${it.id}` ? 'check' : 'copy'" :size="14" />{{ copied === `prompt-${it.id}` ? t("common.copied") : t("common.copy") }}
              </button>
            </div>
            <pre class="prompt-box" data-test="prompt">{{ it.prompt }}</pre>
          </div>

          <div v-if="it.again" class="space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="label">{{ t("pb.again") }}</span>
              <button type="button" class="btn btn-sm" data-test="copy-again" @click="copyItem(it.again, `again-${it.id}`)">
                <AppIcon :name="copied === `again-${it.id}` ? 'check' : 'copy'" :size="14" />{{ copied === `again-${it.id}` ? t("common.copied") : t("common.copy") }}
              </button>
            </div>
            <pre class="prompt-box" data-test="again">{{ it.again }}</pre>
          </div>

          <p class="text-[13px] leading-relaxed text-ink-2">
            <span class="font-medium text-ink">{{ t("pb.expect") }}：</span>{{ it.expect }}
          </p>

          <p v-if="it.tip" class="notice bg-fill text-ink-2">
            <AppIcon name="info" :size="15" class="shrink-0 text-accent" />
            <span>{{ t("pb.tip") }}：{{ it.tip }}</span>
          </p>
        </article>
      </section>
    </template>

    <!-- Custom instructions template -->
    <section class="card space-y-3 px-5 py-4" data-test="rules">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="min-w-0 space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-base font-semibold">{{ book.rules.title }}</h2>
            <span class="badge">{{ t("pb.rulesBadge") }}</span>
          </div>
          <p class="text-[13px] leading-relaxed text-muted">{{ book.rules.hint }}</p>
        </div>
        <button type="button" class="btn btn-sm" data-test="copy-rules" @click="copyItem(book.rules.text, 'rules')">
          <AppIcon :name="copied === 'rules' ? 'check' : 'copy'" :size="14" />{{ copied === 'rules' ? t("common.copied") : t("pb.copyRules") }}
        </button>
      </div>
      <pre class="prompt-box" data-test="rules-text">{{ book.rules.text }}</pre>
    </section>

    <!-- Short commands once the rules are in place -->
    <section class="card space-y-3 px-5 py-4" data-test="shortcuts">
      <div class="space-y-1">
        <h2 class="text-base font-semibold">{{ book.shortcuts.title }}</h2>
        <p class="text-[13px] text-muted">{{ book.shortcuts.hint }}</p>
      </div>
      <div class="divide-y divide-sep">
        <div v-for="(s, i) in book.shortcuts.items" :key="i" class="flex flex-wrap items-start justify-between gap-2 py-3 first:pt-0 last:pb-0">
          <div class="min-w-0 flex-1 space-y-1">
            <div class="label">{{ s.label }}</div>
            <p class="text-[13px] leading-relaxed">{{ s.text }}</p>
          </div>
          <button type="button" class="btn btn-sm shrink-0" data-test="copy-shortcut" @click="copyItem(s.text, `shortcut-${i}`)">
            <AppIcon :name="copied === `shortcut-${i}` ? 'check' : 'copy'" :size="14" />{{ copied === `shortcut-${i}` ? t("common.copied") : t("pb.shortcutCopy") }}
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.prompt-box {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  border-radius: 10px;
  background: var(--color-fill);
  padding: 12px 14px;
  font-size: 13px;
  line-height: 1.65;
  color: var(--color-ink);
}
</style>
