<script setup lang="ts">
// Modified by ShareMyMemo (2026): language switcher and ShareMyMemo GitHub link.
import { computed, onMounted, ref } from "vue";
import { native, shell, type AppSettings, type Appearance, type NoticeKind } from "../desktop";
import { langMode, setLangMode, t, type LangMode } from "../i18n";
import { copy, store, toast } from "../store";
import { appearance as themeAppearance, setAppearance as applyAppearance } from "../theme";
import AppIcon from "./AppIcon.vue";
import ApprovalSwitch from "./ApprovalSwitch.vue";
import AssistantSettings from "./AssistantSettings.vue";
import { SHOW_UPSTREAM_CLOUD } from "../config";
import CloudSettings from "./CloudSettings.vue";
import ModalDialog from "./ModalDialog.vue";

/**
 * The Mac app's settings (⌘,), in small groups: General (the memory folder, opening at login,
 * notifications, updates), Appearance, AI changes (the approval switch), the OpenMyMemo Assistant, OpenMyMemo Cloud (shown or not, and its service), Help, and Advanced (the `openmymemo`
 * command the app installs, desktop/src-tauri/src/launcher.rs). In a browser preview only the parts the
 * panel itself provides show.
 */
const emit = defineEmits<{ close: [] }>();
const app = ref<AppSettings | null>(null);
const vault = computed(() => app.value?.vault ?? store.state?.vault ?? "");
const APPEARANCES: Appearance[] = ["system", "light", "dark"];
const LANGS: LangMode[] = ["auto", "zh-CN", "en"];
const langLabel = (m: LangMode) => (m === "auto" ? t("lang.auto") : m === "zh-CN" ? "简体中文" : "English");
const NOTICES: NoticeKind[] = ["brief", "waiting", "safety"];

onMounted(async () => {
  app.value = await shell.settings();
  if (app.value?.appearance) themeAppearance.value = app.value.appearance;
});

async function run(fn: () => unknown) {
  try {
    await fn();
    app.value = await shell.settings();
  } catch (e) {
    toast(e instanceof Error ? e.message : String(e), "error");
  }
}
const reveal = () => run(() => shell.reveal(vault.value));
const chooseVault = () => run(() => shell.chooseVault());
const toggleAutostart = () => run(() => shell.setAutostart(!app.value?.autostart));
const toggleNotifications = () => run(() => shell.setNotifications(!app.value?.notifications));
const toggleNotice = (kind: NoticeKind) => run(() => shell.setNotice(kind, !app.value?.[`notify_${kind}`]));
const setBriefTime = (e: Event) => {
  const time = (e.target as HTMLInputElement).value;
  if (time) run(() => shell.setBriefTime(time));
};
const toggleUpdates = () => run(() => shell.setCheckUpdates(!app.value?.check_updates));
const toggleChinaMirrors = () => run(() => shell.setChinaMirrors(!app.value?.china_mirrors));
// ShareMyMemo (2026): the command answers with a dialog, which can be seconds away on a slow network. Until
// then the button says it is looking (spinner + "Checking…" + disabled), so a click never looks ignored.
const checking = ref(false);
const checkNow = async () => {
  if (checking.value) return;
  checking.value = true;
  try {
    await run(() => shell.checkForUpdates());
  } finally {
    checking.value = false;
  }
};
const setAppearance = (a: Appearance) => run(() => applyAppearance(a));
</script>

<template>
  <ModalDialog :title="t('set.title')" wide @close="emit('close')">
    <div class="space-y-5 text-sm">
      <section class="space-y-1.5" :aria-label="t('desk.general')">
        <h3 class="label px-1">{{ t("desk.general") }}</h3>
        <div class="card divide-y divide-sep">
          <div class="space-y-2 px-4.5 py-3.5">
            <div class="font-semibold">{{ t("set.folder") }}</div>
            <p class="font-mono text-xs break-all">{{ vault }}</p>
            <p class="text-[13px] text-muted">{{ t("set.folderHelp") }}</p>
            <div v-if="native" class="flex flex-wrap gap-2 pt-1">
              <button type="button" class="btn btn-sm" @click="reveal">
                <AppIcon name="memories" :size="14" />{{ t("ins.showInFinder") }}
              </button>
              <button type="button" class="btn btn-sm" @click="chooseVault">{{ t("set.change") }}</button>
            </div>
          </div>
          <div class="space-y-1 px-4.5 py-3.5">
            <div class="font-semibold">{{ t("set.backupTitle") }}</div>
            <p class="text-[13px] text-muted">{{ t("set.backupHelp") }}</p>
          </div>
          <div v-if="native && app" class="flex items-center gap-4 px-4.5 py-3">
            <div class="min-w-0 flex-1 space-y-0.5">
              <div class="font-semibold">{{ t("set.autostart") }}</div>
              <p class="text-[13px] text-muted">{{ t("set.autostartHelp") }}</p>
            </div>
            <button role="switch" class="switch" :aria-checked="app.autostart" :aria-label="t('set.autostart')" @click="toggleAutostart">
              <span class="switch-knob" />
            </button>
          </div>
          <div v-if="native && app" class="flex items-center gap-4 px-4.5 py-3">
            <div class="min-w-0 flex-1 space-y-0.5">
              <div class="font-semibold">{{ t("desk.notifications") }}</div>
              <p class="text-[13px] text-muted">{{ t("desk.notificationsHelp") }}</p>
            </div>
            <button
              role="switch"
              class="switch"
              :aria-checked="app.notifications"
              :aria-label="t('desk.notificationsHelp')"
              @click="toggleNotifications"
            >
              <span class="switch-knob" />
            </button>
          </div>
          <template v-if="native && app">
            <div v-for="kind in NOTICES" :key="kind" class="flex items-center gap-4 px-4.5 py-3">
              <div class="min-w-0 flex-1 space-y-0.5">
                <div class="font-semibold">{{ t(`desk.notice.${kind}`) }}</div>
                <p class="text-[13px] text-muted">{{ t(`desk.notice.${kind}Help`) }}</p>
              </div>
              <input
                v-if="kind === 'brief'"
                type="time"
                class="input w-auto py-1 text-[13px]"
                :value="app.brief_time"
                :disabled="!app.notify_brief"
                :aria-label="t('desk.notice.briefTime')"
                @change="setBriefTime"
              />
              <button
                role="switch"
                class="switch"
                :aria-checked="app[`notify_${kind}`]"
                :aria-label="t(`desk.notice.${kind}`)"
                @click="toggleNotice(kind)"
              >
                <span class="switch-knob" />
              </button>
            </div>
          </template>
          <div v-if="native && app" class="flex items-center gap-4 px-4.5 py-3">
            <div class="min-w-0 flex-1 space-y-0.5">
              <div class="font-semibold">{{ t("desk.updates") }}</div>
              <p class="text-[13px] text-muted">{{ t("desk.updatesHelp") }}</p>
            </div>
            <button
              type="button"
              class="btn btn-sm inline-flex items-center gap-1.5"
              data-test="check-now"
              :disabled="checking"
              :aria-busy="checking"
              @click="checkNow"
            >
              <span v-if="checking" class="spinner spinner-sm" aria-hidden="true" />
              {{ t(checking ? "desk.checking" : "desk.checkNow") }}
            </button>
            <button
              role="switch"
              class="switch"
              :aria-checked="app.check_updates"
              :aria-label="t('desk.updates')"
              @click="toggleUpdates"
            >
              <span class="switch-knob" />
            </button>
          </div>
          <div v-if="native && app" class="flex items-center gap-4 px-4.5 py-3" data-test="china-mirrors">
            <div class="min-w-0 flex-1 space-y-0.5">
              <div class="font-semibold">{{ t("set.chinaMirrors") }}</div>
              <p class="text-[13px] text-muted">{{ t("set.chinaMirrorsHelp") }}</p>
            </div>
            <button
              role="switch"
              class="switch"
              :aria-checked="app.china_mirrors"
              :aria-label="t('set.chinaMirrors')"
              @click="toggleChinaMirrors"
            >
              <span class="switch-knob" />
            </button>
          </div>
        </div>
      </section>

      <section v-if="native && app" class="space-y-1.5" :aria-label="t('desk.appearance')">
        <h3 class="label px-1">{{ t("desk.appearance") }}</h3>
        <div class="card flex flex-wrap items-center gap-x-4 gap-y-2 px-4.5 py-3">
          <p class="min-w-0 flex-1 text-[13px] text-muted">{{ t("desk.appearanceHelp") }}</p>
          <div class="seg" role="radiogroup" :aria-label="t('desk.appearance')">
            <button
              v-for="a in APPEARANCES"
              :key="a"
              type="button"
              class="seg-item"
              :class="{ 'is-on': app.appearance === a }"
              role="radio"
              :aria-checked="app.appearance === a"
              @click="setAppearance(a)"
            >
              {{ t(`desk.appearance.${a}`) }}
            </button>
          </div>
        </div>
      </section>

      <section class="space-y-1.5" :aria-label="t('lang.label')">
        <h3 class="label px-1">{{ t("lang.label") }}</h3>
        <div class="card flex flex-wrap items-center gap-x-4 gap-y-2 px-4.5 py-3">
          <p class="min-w-0 flex-1 text-[13px] text-muted">{{ t("lang.help") }}</p>
          <div class="seg" role="radiogroup" :aria-label="t('lang.label')">
            <button
              v-for="m in LANGS"
              :key="m"
              type="button"
              class="seg-item"
              :class="{ 'is-on': langMode === m }"
              role="radio"
              :aria-checked="langMode === m"
              @click="setLangMode(m)"
            >
              {{ langLabel(m) }}
            </button>
          </div>
        </div>
      </section>

      <section class="space-y-1.5" :aria-label="t('desk.aiChanges')">
        <h3 class="label px-1">{{ t("desk.aiChanges") }}</h3>
        <ApprovalSwitch />
      </section>

      <AssistantSettings />

      <CloudSettings v-if="SHOW_UPSTREAM_CLOUD" />

      <section v-if="native && app?.launcher" class="space-y-1.5" :aria-label="t('desk.advanced')">
        <h3 class="label px-1">{{ t("desk.advanced") }}</h3>
        <div class="card space-y-2 px-4.5 py-3.5">
          <div class="font-semibold">{{ t("desk.command") }}</div>
          <p class="text-[13px] text-muted">{{ t("desk.commandHelp") }}</p>
          <div class="flex items-center gap-2">
            <code class="min-w-0 flex-1 font-mono text-xs break-all">{{ app.launcher }}</code>
            <button type="button" class="btn btn-sm" @click="copy(app.launcher)">
              <AppIcon name="copy" :size="14" />{{ t("common.copy") }}
            </button>
          </div>
        </div>
      </section>
    </div>
  </ModalDialog>
</template>
