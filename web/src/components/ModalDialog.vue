<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { t } from "../i18n";

import AppIcon from "./AppIcon.vue";

defineProps<{ title: string; wide?: boolean }>();
const emit = defineEmits<{ close: [] }>();
const panel = ref<HTMLElement | null>(null);
let previousFocus: HTMLElement | null = null;

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function onKey(e: KeyboardEvent) {
  if (e.key === "Escape") {
    emit("close");
    return;
  }
  if (e.key !== "Tab" || !panel.value) return;
  const nodes = [...panel.value.querySelectorAll<HTMLElement>(FOCUSABLE)];
  if (!nodes.length) {
    e.preventDefault();
    panel.value.focus();
    return;
  }
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  const active = document.activeElement;
  if (e.shiftKey && (active === first || active === panel.value)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && active === last) {
    e.preventDefault();
    first.focus();
  }
}

// The dialog stays put and scrolls inside itself; the page behind it doesn't scroll along.
let overflow = "";
onMounted(() => {
  previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  window.addEventListener("keydown", onKey);
  overflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow = "hidden";
  nextTick(() => panel.value?.focus());
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKey);
  document.documentElement.style.overflow = overflow;
  previousFocus?.focus?.();
});
</script>

<template>
  <Teleport to="body">
    <div class="modal-overlay fixed inset-0 z-40 flex items-start justify-center bg-overlay p-4 pt-[10vh] backdrop-blur-[2px]" @click.self="emit('close')">
      <div
        ref="panel"
        tabindex="-1"
        class="modal-panel flex max-h-full w-full flex-col rounded-[18px] bg-surface shadow-[0_24px_64px_rgb(0_0_0/0.22),0_0_0_1px_var(--color-ring)] outline-none"
        :class="wide ? 'max-w-3xl' : 'max-w-lg'"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
      >
        <div class="flex shrink-0 items-center justify-between gap-3 px-5.5 pt-4.5 pb-1">
          <h2 class="text-lg font-bold tracking-[-0.01em]">{{ title }}</h2>
          <button class="btn btn-filled btn-icon size-7 min-h-7 rounded-full" :aria-label="t('common.close')" @click="emit('close')">
            <AppIcon name="x" :size="13" />
          </button>
        </div>
        <div class="min-h-0 overflow-y-auto overscroll-contain px-5.5 pt-3 pb-5.5"><slot /></div>
      </div>
    </div>
  </Teleport>
</template>
