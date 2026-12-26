<script setup lang="ts">
import { store } from "../store";
import AppIcon from "./AppIcon.vue";
</script>

<template>
  <Transition
    enter-from-class="translate-y-2 opacity-0"
    enter-active-class="transition duration-200 ease-out"
    leave-to-class="opacity-0"
    leave-active-class="transition duration-150"
  >
    <div
      v-if="store.toast"
      role="status"
      aria-live="polite"
      class="fixed bottom-24 left-1/2 z-50 flex max-w-[90vw] -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium shadow-lg md:bottom-6"
      :class="store.toast.kind === 'error' ? 'bg-danger text-white' : 'bg-ink text-ground'"
    >
      <AppIcon :name="store.toast.kind === 'error' ? 'warning' : 'check'" :size="15" class="shrink-0" />
      <span>{{ store.toast.text }}</span>
    </div>
  </Transition>
</template>
