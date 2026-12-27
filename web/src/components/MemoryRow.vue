<script setup lang="ts">
import { nextTick, ref } from "vue";
import { api, type Kind, type Memory } from "../api";
import AppIcon from "./AppIcon.vue";
import DropMenu from "./DropMenu.vue";
import ModalDialog from "./ModalDialog.vue";
import { groupTitle, relTime, sourceLabel, t } from "../i18n";
import { srcLabel } from "../memoryList";
import { SUPERSEDED, saveText, saving } from "../memorySaves";
import { act, connectorName, store, toast, topicTitle } from "../store";

/** `freshFrom`: the app whose change to this memory is still in the digest (shows a "New" chip). */
const props = defineProps<{
  memory: Memory;
  showTopic?: string;
  freshFrom?: string;
  /** ShareMyMemo (2026): batch selection. `selectable` draws the checkbox; `selected` marks this row. */
  selectable?: boolean;
  selected?: boolean;
}>();
const emit = defineEmits<{ history: [Memory]; select: [boolean] }>();

const editing = ref(false);
const draft = ref("");
const input = ref<HTMLTextAreaElement | null>(null);

// Only what the user typed is written back: an edit box left without typing writes nothing, even when an
// AI app or an editor changed the memory while it was open. Typing is counted, not inferred from the text.
let typed = 0; // input events so far
let startedAt = 0; // the count when this edit began
let baseline = ""; // the memory's text when this edit began

async function startEdit() {
  draft.value = baseline = props.memory.content;
  startedAt = typed;
  editing.value = true;
  await nextTick();
  input.value?.focus();
}

async function save() {
  if (!editing.value) return; // Return already saved; the box going away mustn't save again
  editing.value = false;
  const { id, content, last_actor } = props.memory;
  const text = draft.value.trim();
  if (typed === startedAt || !text) return;
  // With a save on its way, the memory's text here is out of date, so it can't tell that nothing changed.
  if (!saving(id) && text === content) return;
  // Someone else changed it meanwhile: the user's words win, and they hear that theirs is in the history.
  const meanwhile = content !== baseline && last_actor !== "user";
  const saved = await saveText(id, text); // one save per memory at a time, newest last (memorySaves.ts)
  if (saved && saved !== SUPERSEDED && meanwhile) toast(t("ins.changedMeanwhile", { who: srcLabel(last_actor) }));
}

function onKey(e: KeyboardEvent) {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    save();
  } else if (e.key === "Escape") {
    editing.value = false;
  }
}

const m = () => props.memory;
const patch = (body: Parameters<typeof api.patchMemory>[1]) => act(() => api.patchMemory(m().id, body));
const setKind = (kind: Kind) => patch({ kind });
const archive = () => act(() => api.archive(m().id));
const restore = () => act(() => api.restore(m().id));
const togglePrivate = () => patch({ private: !m().private });
const move = (topic: string) => patch({ topic });
const confirming = ref(false);
async function deleteForever() {
  confirming.value = false;
  await act(() => api.deleteMemory(m().id), t("mem.deletedForever"));
}
</script>

<template>
  <div
    class="group relative flex gap-3 px-4.5 py-3 transition-colors hover:bg-hover"
    :class="selected ? 'bg-accent-soft/60 shadow-[inset_2px_0_0_var(--color-accent)]' : ''"
    :data-selected="selected ? 'true' : undefined"
  >
    <!-- ShareMyMemo (2026): picking several memories at once, without opening each one -->
    <input
      v-if="selectable"
      type="checkbox"
      class="check mt-[3px] shrink-0"
      :checked="selected"
      :aria-label="t('mem.selectRow')"
      data-test="row-select"
      @change="emit('select', ($event.target as HTMLInputElement).checked)"
    />
    <div class="min-w-0 flex-1">
      <textarea
        v-if="editing"
        ref="input"
        v-model="draft"
        rows="2"
        class="input text-[15px]"
        :aria-label="t('mem.text')"
        @input="typed++"
        @keydown="onKey"
        @blur="save"
      />
      <p v-else class="cursor-text text-[15px] leading-relaxed break-words" @dblclick="startEdit">
        <AppIcon v-if="memory.pinned" name="starFill" :size="14" class="mr-1.5 inline align-[-2px] text-wait" />
        <span class="sr-only" v-if="memory.pinned">{{ t("mem.pinned") }}: </span>{{ memory.content }}
      </p>
      <div class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
        <a
          v-if="freshFrom"
          href="#/changes"
          class="chip chip-fresh hover:brightness-95"
          :title="t('mem.newTitle', { app: freshFrom })"
        >{{ t("mem.new") }}</a>
        <select
          class="chip cursor-pointer appearance-none border-0 outline-none [field-sizing:content] hover:bg-fill-strong"
          :value="memory.kind"
          :aria-label="t('mem.kinds')"
          @change="setKind(($event.target as HTMLSelectElement).value as Kind)"
        >
          <option v-for="k in store.state?.kinds" :key="k" :value="k">{{ t(`kind.${k}`) }}</option>
        </select>
        <span v-if="showTopic" class="chip">{{ showTopic }}</span>
        <span v-if="memory.effective_private" class="chip chip-private"><AppIcon name="lock" :size="11" />{{ t("common.private") }}</span>
        <span>{{ memory.source.startsWith("connector:") ? connectorName(memory.source.slice(10)) : sourceLabel(memory.source) }}</span>
        <span aria-hidden="true">·</span>
        <span :title="memory.updated_at">{{ relTime(memory.updated_at) }}</span>
        <template v-if="memory.until">
          <span aria-hidden="true">·</span>
          <span :class="memory.review_due ? 'font-semibold text-wait-ink' : ''">{{ t("mem.until", { date: memory.until }) }}</span>
        </template>
        <template v-if="memory.version > 1">
          <span aria-hidden="true">·</span><span>v{{ memory.version }}</span>
        </template>
      </div>
    </div>

    <div class="flex shrink-0 items-start gap-0.5 opacity-70 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 has-[[aria-expanded=true]]:opacity-100">
      <template v-if="memory.status === 'active'">
        <button class="btn btn-ghost btn-icon max-md:hidden" :title="t('mem.edit')" :aria-label="t('mem.edit')" @click="startEdit">
          <AppIcon name="pencil" />
        </button>
        <button
          class="btn btn-ghost btn-icon max-md:hidden"
          :class="memory.pinned ? 'text-wait' : ''"
          :title="memory.pinned ? t('mem.unpin') : t('mem.pin')"
          :aria-label="memory.pinned ? t('mem.unpin') : t('mem.pin')"
          :aria-pressed="memory.pinned"
          @click="patch({ pinned: !memory.pinned })"
        >
          <AppIcon :name="memory.pinned ? 'starFill' : 'star'" />
        </button>
        <DropMenu :label="t('common.more')">
          <!-- phones have no hover, so the row's own buttons live here -->
          <button class="menu-item md:hidden" role="menuitem" @click="startEdit">
            <AppIcon name="pencil" class="text-muted" />{{ t("mem.edit") }}
          </button>
          <button class="menu-item md:hidden" role="menuitem" @click="patch({ pinned: !memory.pinned })">
            <AppIcon :name="memory.pinned ? 'starFill' : 'star'" class="text-muted" />{{ memory.pinned ? t("mem.unpin") : t("mem.pin") }}
          </button>
          <button class="menu-item" role="menuitem" @click="togglePrivate">
            <AppIcon name="lock" class="text-muted" />{{ memory.private ? t("mem.makePublic") : t("mem.makePrivate") }}
          </button>
          <button class="menu-item" role="menuitem" @click="emit('history', memory)">
            <AppIcon name="clock" class="text-muted" />{{ t("mem.history") }}
          </button>
          <div class="menu-sep" />
          <div class="px-2.5 py-1 text-xs text-muted">{{ t("mem.moveTo") }}</div>
          <template v-for="g in store.state?.groups" :key="g.id">
            <template v-if="g.topics.some((s) => s !== memory.topic)">
              <div class="px-2.5 pt-1.5 pb-0.5 text-[11px] font-semibold text-muted">{{ groupTitle(g) }}</div>
              <button
                v-for="slug in g.topics.filter((s) => s !== memory.topic)"
                :key="slug"
                class="menu-item py-1 text-[13px]"
                role="menuitem"
                @click="move(slug)"
              >{{ topicTitle(slug) }}</button>
            </template>
          </template>
          <div class="menu-sep" />
          <button class="menu-item text-danger hover:bg-danger-soft" role="menuitem" @click="archive">
            {{ t("mem.archive") }}
          </button>
          <button class="menu-item text-danger hover:bg-danger-soft" role="menuitem" @click="confirming = true">
            <AppIcon name="trash" class="text-muted" />{{ t("mem.deleteForever") }}
          </button>
        </DropMenu>
      </template>
      <template v-else>
        <button class="btn btn-sm" @click="restore">{{ t("mem.restore") }}</button>
        <button class="btn btn-danger-solid btn-sm" data-test="row-delete-forever" @click="confirming = true">
          <AppIcon name="trash" :size="14" />{{ t("mem.deleteForever") }}
        </button>
        <button class="btn btn-ghost btn-sm" @click="emit('history', memory)">{{ t("mem.history") }}</button>
      </template>
    </div>
  </div>
  <ModalDialog v-if="confirming" :title="t('mem.deleteTitle')" @close="confirming = false">
    <div class="space-y-4 text-sm">
      <p class="text-ink-2">{{ t("mem.deleteBody") }}</p>
      <p class="line-clamp-3 rounded-[10px] bg-surface px-3 py-2 text-[13px] text-muted">{{ memory.content }}</p>
      <div class="flex justify-end gap-2">
        <button type="button" class="btn" @click="confirming = false">{{ t("common.cancel") }}</button>
        <button type="button" class="btn btn-danger-solid" data-test="confirm-delete" @click="deleteForever">
          <AppIcon name="trash" :size="14" />{{ t("mem.deleteConfirm") }}
        </button>
      </div>
    </div>
  </ModalDialog>
</template>
