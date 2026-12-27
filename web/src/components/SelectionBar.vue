<script setup lang="ts">
// ShareMyMemo (2026): the bar that appears above the list while memories are selected: what's picked, the
// actions, and the way out. It floats over the list's top edge so the rows behind stay readable.
import { computed, ref } from "vue";
import type { Kind } from "../api";
import AppIcon from "./AppIcon.vue";
import DropMenu from "./DropMenu.vue";
import { groupTitle, t } from "../i18n";
import { store, topicTitle } from "../store";
import type { BatchAction } from "../selection";

const props = defineProps<{
  count: number;
  allPicked: boolean;
  busy: boolean;
  /** Rows currently shown: "select all" means these. */
  shown: number;
  /** What the list is showing: an archived list restores instead of archiving. */
  archived: boolean;
}>();
const emit = defineEmits<{
  selectAll: [boolean];
  action: [BatchAction, { topic?: string; kind?: Kind }];
  done: [];
}>();

const confirming = ref(false);
const KINDS: Kind[] = ["fact", "preference", "ongoing", "instruction", "event"];

const topics = computed(() => store.state?.topics ?? []);

const act = (a: BatchAction, extra: { topic?: string; kind?: Kind } = {}) => emit("action", a, extra);
const askDelete = () => {
  confirming.value = true;
};
const confirmDelete = () => {
  confirming.value = false;
  act("delete");
};
</script>

<template>
  <div class="action-bar" data-test="selection-bar">
    <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span class="text-[13px] font-semibold text-ink">{{ t("mem.selectedCount", { n: count }) }}</span>
      <span class="text-xs text-muted">/ {{ shown }}</span>
      <button type="button" class="btn btn-link btn-sm" @click="emit('selectAll', !allPicked)">
        {{ allPicked ? t("mem.selectNone") : t("mem.selectAll") }}
      </button>
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      <button
        v-if="archived"
        type="button"
        class="btn btn-sm"
        :disabled="busy || !count"
        data-test="batch-restore"
        @click="act('restore')"
      >
        <AppIcon name="restore" :size="14" />{{ t("mem.batch.restore") }}
      </button>
      <button
        v-else
        type="button"
        class="btn btn-sm"
        :disabled="busy || !count"
        data-test="batch-archive"
        @click="act('archive')"
      >
        <AppIcon name="archive" :size="14" />{{ t("mem.batch.archive") }}
      </button>

      <DropMenu
        v-if="!archived"
        :label="t('mem.batch.move')"
        :button-class="busy || !count ? 'btn btn-sm opacity-50 pointer-events-none' : 'btn btn-sm'"
        align="right"
        width="w-56"
      >
        <template #button>{{ t("mem.batch.move") }}<AppIcon name="chevronDown" :size="12" /></template>
        <template v-for="g in store.state?.groups ?? []" :key="g.id">
          <div class="px-2.5 py-1 text-[11px] font-semibold tracking-wide text-muted uppercase">{{ groupTitle(g.id) }}</div>
          <button
            v-for="slug in g.topics"
            :key="slug"
            type="button"
            class="menu-item"
            :disabled="busy || !count"
            data-test="batch-move-to"
            @click="act('move', { topic: slug })"
          >{{ topicTitle(slug) }}</button>
        </template>
        <div v-if="!topics.length" class="px-2.5 py-2 text-xs text-muted">{{ t("common.loading") }}</div>
      </DropMenu>

      <DropMenu
        v-if="!archived"
        :label="t('mem.batch.kind')"
        :button-class="busy || !count ? 'btn btn-sm opacity-50 pointer-events-none' : 'btn btn-sm'"
        align="right"
        width="w-40"
      >
        <template #button>{{ t("mem.batch.kind") }}<AppIcon name="chevronDown" :size="12" /></template>
        <button
          v-for="k in KINDS"
          :key="k"
          type="button"
          class="menu-item"
          :disabled="busy || !count"
          data-test="batch-kind-to"
          @click="act('kind', { kind: k })"
        >{{ t(`kind.${k}`) }}</button>
      </DropMenu>

      <button
        type="button"
        class="btn btn-danger btn-sm"
        :disabled="busy || !count"
        data-test="batch-delete"
        @click="askDelete"
      >
        <AppIcon name="trash" :size="14" />{{ t("mem.batch.delete") }}
      </button>

      <button type="button" class="btn btn-ghost btn-sm" data-test="batch-done" @click="emit('done')">
        {{ t("mem.selectDone") }}
      </button>
    </div>
  </div>

  <!-- deleting for good asks once, in the panel's own dialog rather than a browser confirm() -->
  <div v-if="confirming" class="fixed inset-0 z-50 grid place-items-center bg-overlay p-6" @click.self="confirming = false">
    <div class="card w-full max-w-[420px] space-y-4 p-5">
      <h2 class="text-[16px] font-semibold">{{ t("mem.batch.confirmDelete", { n: count }) }}</h2>
      <p class="text-[13px] leading-relaxed text-muted">{{ t("mem.batch.confirmDeleteBody") }}</p>
      <div class="flex justify-end gap-2">
        <button type="button" class="btn btn-sm" @click="confirming = false">{{ t("common.cancel") }}</button>
        <button type="button" class="btn btn-danger btn-sm" data-test="batch-delete-confirm" @click="confirmDelete">
          {{ t("mem.batch.delete") }}
        </button>
      </div>
    </div>
  </div>
</template>