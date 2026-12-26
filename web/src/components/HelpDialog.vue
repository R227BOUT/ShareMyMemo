<script setup lang="ts">
// ShareMyMemo (2026): Help & about dialog — moved out of Settings so help, updates and feedback are one click away.
import { onMounted, ref } from "vue";
import { native, shell, ui, type AppSettings } from "../desktop";
import { t } from "../i18n";
import { store, toast } from "../store";
import AppIcon from "./AppIcon.vue";
import ModalDialog from "./ModalDialog.vue";

const emit = defineEmits<{ close: [] }>();
const app = ref<AppSettings | null>(null);
const GITHUB = "https://github.com/R227BOUT/ShareMyMemo";
const RELEASES = `${GITHUB}/releases`;

onMounted(async () => {
  app.value = await shell.settings();
});

function go(hash: string) {
  emit("close");
  location.hash = hash;
}
function sendFeedback() {
  emit("close");
  ui.feedbackOpen = true;
}
async function checkUpdate() {
  try {
    const res: unknown = await shell.checkForUpdates();
    if (res === false) toast(t("desk.upToDate"));
  } catch (e) {
    toast(e instanceof Error ? e.message : String(e), "error");
  }
}
async function revealLog() {
  if (!app.value) return;
  try {
    await shell.reveal(app.value.log);
  } catch (e) {
    toast(e instanceof Error ? e.message : String(e), "error");
  }
}
</script>

<template>
  <ModalDialog :title="t('help.title')" @close="emit('close')">
    <div class="card divide-y divide-sep text-sm" data-test="help-list">
      <button type="button" class="flex w-full items-center gap-2 px-4.5 py-3 text-left font-semibold transition-colors hover:bg-hover" data-test="about" @click="go('#/about')">
        <span class="flex-1">{{ t("set.about") }}</span><AppIcon name="info" :size="14" class="text-muted" />
      </button>
      <button type="button" class="flex w-full items-center gap-2 px-4.5 py-3 text-left font-semibold transition-colors hover:bg-hover" data-test="open-guide" @click="go('#/welcome')">
        <span class="flex-1">{{ t("set.openGuide") }}</span><AppIcon name="star" :size="14" class="text-muted" />
      </button>
      <button v-if="native && app" type="button" class="flex w-full items-center gap-2 px-4.5 py-3 text-left font-semibold transition-colors hover:bg-hover" data-test="check-updates" @click="checkUpdate">
        <span class="flex-1">{{ t("set.checkNow") }}</span><AppIcon name="refresh" :size="14" class="text-muted" />
      </button>
      <a :href="RELEASES" target="_blank" rel="noopener" class="flex items-center gap-2 px-4.5 py-3 font-semibold transition-colors hover:bg-hover" data-test="releases-link">
        <span class="flex-1">{{ t("set.checkUpdates") }}</span><AppIcon name="download" :size="14" class="text-muted" />
      </a>
      <button type="button" class="flex w-full items-center gap-2 px-4.5 py-3 text-left font-semibold transition-colors hover:bg-hover" data-test="feedback" @click="sendFeedback">
        <span class="flex-1">{{ t("fb.send") }}</span><AppIcon name="arrowRight" :size="14" class="text-muted" />
      </button>
      <a :href="GITHUB" target="_blank" rel="noopener" class="flex items-center gap-2 px-4.5 py-3 font-semibold transition-colors hover:bg-hover" data-test="github-link">
        <span class="flex-1">{{ t("desk.github") }}</span><AppIcon name="arrowRight" :size="14" class="text-muted" />
      </a>
      <button v-if="native && app" type="button" class="flex w-full items-center gap-2 px-4.5 py-3 text-left font-semibold transition-colors hover:bg-hover" data-test="open-log" @click="revealLog">
        <span class="flex-1">{{ t("desk.log") }}</span><AppIcon name="file" :size="14" class="text-muted" />
      </button>
      <p class="px-4.5 py-3 text-xs text-muted">{{ t("set.version", { version: app?.version ?? store.state?.version ?? "" }) }}</p>
    </div>
  </ModalDialog>
</template>
