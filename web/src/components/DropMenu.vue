<script setup lang="ts">
// Modified by ShareMyMemo (2026): the menu is rendered at the document body with fixed positioning, so a
// scrolling or overflow-hidden container never clips it (the memory inspector's topic menu used to lose
// its lower entries); it flips above the button when there isn't room below and scrolls when it's tall.
import { nextTick, onBeforeUnmount, ref, watch } from "vue";
import type { IconName } from "../icons";
import AppIcon from "./AppIcon.vue";

/** A button that opens a small menu. Clicking an item, clicking outside or pressing Escape closes it. */
const props = withDefaults(defineProps<{
  label: string;
  icon?: IconName;
  buttonClass?: string;
  align?: "left" | "right";
  up?: boolean;
  width?: string;
}>(), { icon: "more", buttonClass: "btn btn-ghost btn-icon", align: "right", up: false, width: "w-56" });

const open = ref(false);
const root = ref<HTMLElement | null>(null);
const menu = ref<HTMLElement | null>(null);
const pos = ref<Record<string, string>>({ visibility: "hidden" });

/** Place the open menu next to its button, inside the window: below it when there is room, else above. */
function place() {
  const trigger = root.value?.querySelector("button");
  const el = menu.value;
  if (!trigger || !el) return;
  const r = trigger.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const gap = 4;
  const margin = 8;
  const w = el.offsetWidth || 224;
  const left = Math.min(Math.max(margin, props.align === "right" ? r.right - w : r.left), Math.max(margin, vw - w - margin));
  const want = el.scrollHeight;
  const below = vh - r.bottom - gap - margin;
  const above = r.top - gap - margin;
  const up = props.up || (below < Math.min(want, 240) && above > below);
  const room = Math.max(120, up ? above : below);
  const height = want > 0 ? Math.min(want, room) : room;
  const top = up ? Math.max(margin, r.top - gap - height) : r.bottom + gap;
  pos.value = {
    position: "fixed",
    left: `${Math.round(left)}px`,
    top: `${Math.round(top)}px`,
    marginTop: "0",
    maxHeight: `${Math.round(height)}px`,
    overflowY: want > height ? "auto" : "hidden",
    visibility: "visible",
  };
}

function onPointer(e: PointerEvent) {
  const t = e.target as Node | null;
  if (t && (root.value?.contains(t) || menu.value?.contains(t))) return;
  open.value = false;
}
function onKey(e: KeyboardEvent) {
  if (e.key === "Escape") open.value = false;
}
function onViewport() {
  if (open.value) place();
}
function listen(on: boolean) {
  if (on) {
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onViewport);
    window.addEventListener("scroll", onViewport, true);
  } else {
    window.removeEventListener("pointerdown", onPointer);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", onViewport);
    window.removeEventListener("scroll", onViewport, true);
  }
}
watch(open, async (v) => {
  listen(v);
  if (v) {
    pos.value = { visibility: "hidden" };
    await nextTick();
    place();
  }
});
onBeforeUnmount(() => listen(false));

const close = () => (open.value = false);
defineExpose({ close });
</script>

<template>
  <div ref="root" class="relative">
    <button
      type="button"
      :class="buttonClass"
      :aria-label="label"
      :title="label"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click="open = !open"
    >
      <slot name="button"><AppIcon :name="icon" /></slot>
    </button>
    <Teleport to="body">
      <div
        v-if="open"
        ref="menu"
        class="menu"
        :class="width"
        :style="pos"
        role="menu"
        @click="close"
      >
        <slot :close="close" />
      </div>
    </Teleport>
  </div>
</template>
