<script setup lang="ts">
// ShareMyMemo (2026): quick-capture dialog — jot one memory down without leaving the current page.
import { computed, onMounted, ref } from "vue";
import { api } from "../api";
import { t } from "../i18n";
import { act, store, topicTitle } from "../store";
import AppIcon from "./AppIcon.vue";
import ModalDialog from "./ModalDialog.vue";

const emit = defineEmits<{ close: [] }>();

const text = ref("");
const topic = ref("");
const busy = ref(false);
const box = ref<HTMLTextAreaElement | null>(null);
const MAX = 2000;

onMounted(() => box.value?.focus());

const ready = computed(() => !!text.value.trim() && !busy.value);

async function save() {
  const content = text.value.replace(/\s+/g, " ").trim();
  if (!content || busy.value) return;
  busy.value = true;
  const saved = await act(() => api.addMemory({ content, topic: topic.value || undefined }), t("quick.saved"));
  busy.value = false;
  if (saved) emit("close");
}

function onKey(e: KeyboardEvent) {
  if (e.isComposing) return;
  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
    e.preventDefault();
    save();
  }
}
</script>

<template>
  <ModalDialog :title="t('quick.title')" @close="emit('close')">
    <form class="space-y-3" data-test="quick-note" @submit.prevent="save">
      <p class="text-[13px] text-muted">{{ t("quick.lead") }}</p>
      <textarea
        ref="box"
        v-model="text"
        class="input min-h-28 w-full resize-y bg-surface text-[15px]"
        :maxlength="MAX"
        :placeholder="t('quick.placeholder')"
        :aria-label="t('quick.title')"
        :disabled="busy"
        data-test="quick-text"
        @keydown="onKey"
      />
      <div class="flex flex-wrap items-center justify-between gap-2">
        <label class="flex items-center gap-2 text-[13px] text-muted">
          <span>{{ t("quick.topic") }}</span>
          <select v-model="topic" class="input select w-auto bg-surface" :aria-label="t('quick.topic')" data-test="quick-topic">
            <option value="">{{ t("quick.autoTopic") }}</option>
            <option v-for="tp in store.state?.topics" :key="tp.slug" :value="tp.slug">{{ topicTitle(tp.slug) }}</option>
          </select>
        </label>
        <span class="text-xs text-muted">{{ t("quick.hint") }}</span>
      </div>
      <div class="flex justify-end gap-2 pt-1">
        <button type="button" class="btn" @click="emit('close')">{{ t("common.cancel") }}</button>
        <button type="submit" class="btn btn-primary" :disabled="!ready" data-test="quick-save">
          <AppIcon name="check" :size="14" />{{ t("quick.save") }}
        </button>
      </div>
    </form>
  </ModalDialog>
</template>
