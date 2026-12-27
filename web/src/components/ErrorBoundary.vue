<script setup lang="ts">
// ShareMyMemo (2026): the page-level fallback for a render error. Without it a component that throws while
// rendering unmounts the whole app and leaves an empty white window with no way back except restarting. This
// keeps the shell usable: the message, the failing component, and two ways out (reload, or go to the panel's
// start page).
import { onErrorCaptured, ref } from "vue";
import AppIcon from "./AppIcon.vue";
import { t } from "../i18n";

const error = ref<Error | null>(null);
const where = ref("");

onErrorCaptured((err, _instance, info) => {
  error.value = err instanceof Error ? err : new Error(String(err));
  where.value = info;
  // Keep it out of the console's "unhandled" list: this is the handler.
  console.error("ShareMyMemo: a page failed to render:", err, info);
  return false;
});

const reload = () => location.reload();
const goHome = () => {
  error.value = null;
  location.hash = "#/home";
};
const copy = async () => {
  const text = `${error.value?.name}: ${error.value?.message}\n${error.value?.stack ?? ""}\n(${where.value})`;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // clipboard blocked: the text stays selectable on screen
  }
};
</script>

<template>
  <div v-if="error" class="flex min-h-[70vh] items-center justify-center px-6 py-12" data-test="error-boundary">
    <div class="card w-full max-w-[560px] space-y-4 p-6">
      <div class="flex items-center gap-2.5">
        <span class="grid size-8 shrink-0 place-items-center rounded-full bg-danger-soft text-danger-solid">
          <AppIcon name="warning" :size="16" />
        </span>
        <h2 class="text-[17px] font-semibold">{{ t("err.title") }}</h2>
      </div>
      <p class="text-sm leading-relaxed text-ink-2">{{ t("err.body") }}</p>
      <pre class="max-h-40 overflow-auto rounded-[10px] bg-sunken px-3.5 py-3 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words text-muted">{{ error.name }}: {{ error.message }}</pre>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn btn-primary btn-sm" @click="reload">{{ t("err.reload") }}</button>
        <button type="button" class="btn btn-sm" @click="goHome">{{ t("err.home") }}</button>
        <button type="button" class="btn btn-quiet btn-sm" @click="copy">{{ t("err.copy") }}</button>
      </div>
      <p class="text-xs leading-relaxed text-muted">{{ t("err.tip") }}</p>
    </div>
  </div>
  <slot v-else />
</template>