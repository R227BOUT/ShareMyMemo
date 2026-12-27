<script setup lang="ts">
import { ref } from "vue";
import { api, type FilePreview, type ImportItem } from "../api";
import AppIcon from "../components/AppIcon.vue";
import ImportChats from "../components/ImportChats.vue";
import ImportFiles from "../components/ImportFiles.vue";
import ImportPaste from "../components/ImportPaste.vue";
import ImportPreview from "../components/ImportPreview.vue";
import PageHeader from "../components/PageHeader.vue";
import SortDialog from "../components/SortDialog.vue";
import { t, tn } from "../i18n";
import { copy, importTopicTitle, store, topicsBySlug, topicTitle, toast } from "../store";

const SOURCES = ["chatgpt", "claude", "gemini", "files", "markdown", "json", "chats"] as const;
const source = ref<(typeof SOURCES)[number]>("chatgpt");
/** After an import: its source (a file names its own), how many landed in the from-<source> topic, and how many
 * in topics the source named. */
const done = ref<{ source: string; slug: string; n: number; named: number } | null>(null);
const sorting = ref<string | null>(null);

const exportFormat = ref<"markdown" | "claude" | "chatgpt" | "json">("claude");
const includePrivate = ref(false);
const exported = ref("");

function pickSource(s: (typeof SOURCES)[number]) {
  source.value = s;
  done.value = null;
  dropPreview.value = null;
}

// ---- ShareMyMemo (2026): drag files onto the import area ----

const dropping = ref(false);
const dropPreview = ref<{ name: string; source: string; items: ImportItem[] } | null>(null);
let dragDepth = 0;

const hasFiles = (e: DragEvent) => !!e.dataTransfer && [...e.dataTransfer.types].includes("Files");

function onDragEnter(e: DragEvent) {
  if (!hasFiles(e)) return;
  dragDepth++;
  dropping.value = true;
}

function onDragLeave() {
  dragDepth = Math.max(0, dragDepth - 1);
  if (!dragDepth) dropping.value = false;
}

/** Read the dropped files in the browser, preview them through the same endpoint as "choose a file", and merge
 * them into one list whose duplicates inside the drop are unticked by default. */
async function onDrop(e: DragEvent) {
  dragDepth = 0;
  dropping.value = false;
  const files = [...(e.dataTransfer?.files ?? [])];
  if (!files.length) return;
  done.value = null;
  try {
    const previews: FilePreview[] = [];
    for (const f of files) previews.push(await api.importFile({ name: f.name, text: await f.text() }));
    const seen = new Map<string, string>();
    const items: ImportItem[] = [];
    for (const pv of previews) {
      for (const it of pv.items) {
        const key = it.content.trim().toLowerCase();
        const copyItem = { ...it };
        if (seen.has(key)) {
          copyItem.include = false;
          copyItem.duplicate_of = it.duplicate_of ?? seen.get(key)!;
        } else {
          seen.set(key, it.duplicate_of ?? `drop:${items.length}`);
        }
        items.push(copyItem);
      }
    }
    if (!items.length) {
      toast(t("imp.nothing"), "error");
      return;
    }
    dropPreview.value = { name: files.map((f) => f.name).join("、"), source: previews[0].source, items };
  } catch (err) {
    toast(err instanceof Error ? err.message : String(err), "error");
  }
}

function onDroppedImported(res: { slug: string; n: number; named: number }) {
  const src = dropPreview.value?.source ?? "files";
  dropPreview.value = null;
  done.value = { source: src, ...res };
}

// ShareMyMemo (2026): a topic picker next to the format. Empty means everything, as before.
const exportTopics = ref<string[]>([]);
async function runExport() {
  exported.value = await api.exportText(exportFormat.value, includePrivate.value, exportTopics.value);
}

function download() {
  const ext = exportFormat.value === "json" ? "json" : exportFormat.value === "markdown" ? "md" : "txt";
  const url = URL.createObjectURL(new Blob([exported.value], { type: "text/plain;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `sharemymemo-${exportFormat.value}.${ext}` });
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="mx-auto max-w-[820px] space-y-8">
    <PageHeader :title="t('nav.import')" :subtitle="t('imp.subtitle')" />

    <section
      class="relative space-y-4 rounded-[14px] transition-shadow"
      :class="{ 'drop-active': dropping }"
      data-test="import-section"
      @dragenter.prevent="onDragEnter"
      @dragover.prevent
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
    >
      <h2 class="section-title">{{ t("imp.title") }}</h2>
      <div class="seg" role="radiogroup" :aria-label="t('imp.source')">
        <button
          v-for="s in SOURCES"
          :key="s"
          class="seg-item"
          :class="{ 'is-on': source === s }"
          role="radio"
          :aria-checked="source === s"
          @click="pickSource(s)"
        >{{ t(`imp.src.${s}`) }}</button>
      </div>
      <p class="flex items-center gap-1.5 text-[13px] text-muted">
        <AppIcon name="download" :size="14" />{{ t("imp.drop.tip") }}
      </p>

      <div v-if="done" class="card space-y-3 p-4.5">
        <div class="flex gap-3">
          <AppIcon name="changes" :size="22" class="mt-px text-fresh" />
          <div class="space-y-0.5">
            <p class="font-semibold">{{ tn("imp.done", done.n, { topic: importTopicTitle(done.source) }) }}</p>
            <p v-if="done.named" class="text-[13px] text-muted">{{ tn("imp.doneNamed", done.named) }}</p>
            <p v-if="done.n" class="text-[13px] text-muted">{{ t("imp.doneHint") }}</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-2 pl-[34px]">
          <button v-if="done.n && topicsBySlug[done.slug]" class="btn btn-primary btn-sm" @click="sorting = done.slug">{{ t("mem.sort") }}</button>
          <a v-if="topicsBySlug[done.slug]" :href="`#/memories/${encodeURIComponent(done.slug)}`" class="btn btn-sm">
            {{ t("imp.open", { topic: topicTitle(done.slug) }) }}
          </a>
          <button class="btn btn-ghost btn-sm" @click="done = null">{{ t("imp.more") }}</button>
        </div>
      </div>

      <template v-else-if="dropPreview">
        <p class="text-sm font-semibold" data-test="drop-from">{{ t("imp.drop.from", { name: dropPreview.name }) }}</p>
        <ImportPreview
          :source="dropPreview.source"
          :items="dropPreview.items"
          @imported="onDroppedImported"
          @cancel="dropPreview = null"
        />
      </template>

      <template v-else>
        <p class="text-[13px] text-muted">{{ t(`imp.help.${source}`) }}</p>
        <ImportFiles v-if="source === 'files'" @imported="done = $event" />
        <ImportChats v-else-if="source === 'chats'" @imported="done = $event" />
        <ImportPaste v-else :source="source" @imported="done = { source, ...$event }" />
      </template>

      <div
        v-if="dropping"
        class="dropzone pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
        data-test="drop-overlay"
      >
        <p class="flex items-center gap-2 text-sm font-semibold">
          <AppIcon name="download" :size="18" />{{ t("imp.drop.hint") }}
        </p>
      </div>
      <SortDialog v-if="sorting" :topic="sorting" @close="sorting = null" />
    </section>

    <section class="space-y-4 border-t border-sep pt-8">
      <h2 class="section-title">{{ t("exp.title") }}</h2>
      <p class="text-[13px] text-muted">{{ t("exp.hint") }}</p>
      <div class="flex flex-wrap items-center gap-3">
        <select v-model="exportFormat" class="input select w-auto font-medium" :aria-label="t('exp.title')">
          <option v-for="f in (['claude', 'chatgpt', 'markdown', 'json'] as const)" :key="f" :value="f">{{ t(`exp.${f}`) }}</option>
        </select>
        <label class="flex items-center gap-2 text-sm">
          <input v-model="includePrivate" type="checkbox" class="check" /> {{ t("exp.includePrivate") }}
        </label>
        <button class="btn" @click="runExport">{{ t("imp.preview") }}</button>
      </div>
      <div class="space-y-2" data-test="export-topics">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-[13px] text-muted">{{ t("exp.onlyTopics") }}</span>
          <button type="button" class="btn btn-link btn-sm" @click="exportTopics = []">{{ t("exp.allTopics") }}</button>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="tp in store.state?.topics ?? []"
            :key="tp.slug"
            type="button"
            class="pill"
            :class="exportTopics.includes(tp.slug) ? 'pill-on' : 'pill-off'"
            :aria-pressed="exportTopics.includes(tp.slug)"
            :data-test="`export-topic-${tp.slug}`"
            @click="exportTopics = exportTopics.includes(tp.slug) ? exportTopics.filter((x) => x !== tp.slug) : [...exportTopics, tp.slug]"
          >
            <AppIcon v-if="tp.private" name="lock" :size="12" />{{ topicTitle(tp.slug) }}
          </button>
        </div>
        <p v-if="exportTopics.length" class="text-xs text-muted">{{ t("exp.scopedCount", { n: exportTopics.length }) }}</p>
      </div>
      <div v-if="exported" class="space-y-2">
        <pre class="card max-h-80 overflow-auto p-4.5 font-mono text-xs leading-relaxed whitespace-pre-wrap">{{ exported }}</pre>
        <div class="flex gap-2">
          <button class="btn btn-sm" @click="copy(exported)"><AppIcon name="copy" :size="14" />{{ t("exp.copy") }}</button>
          <button class="btn btn-sm" @click="download"><AppIcon name="download" :size="14" />{{ t("exp.download") }}</button>
        </div>
      </div>
    </section>
  </div>
</template>
