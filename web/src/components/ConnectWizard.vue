<script setup lang="ts">
// ShareMyMemo (2026): guided three-step connection wizard — detect the app, write its config, test the link.
import { computed, onMounted, ref } from "vue";
import { api, type AppStatus, type ConnectResult } from "../api";
import { relTime, t } from "../i18n";
import { refresh, toast } from "../store";
import AppIcon from "./AppIcon.vue";
import ModalDialog from "./ModalDialog.vue";

const props = defineProps<{ preset?: string | null }>();
const emit = defineEmits<{ close: []; connected: [id: string] }>();

const STEPS = [1, 2, 3] as const;
const step = ref<(typeof STEPS)[number]>(1);
const apps = ref<AppStatus[] | null>(null);
const picked = ref<AppStatus | null>(null);
const busy = ref(false);
const result = ref<ConnectResult | null>(null);
const after = ref<AppStatus | null>(null);
const testing = ref(false);

const rank = (a: AppStatus) => (a.in_use ? 0 : a.installed && !a.connected ? 1 : a.connected ? 2 : 3);

async function detect() {
  busy.value = true;
  try {
    const cat = await api.apps();
    const list = cat.apps.filter((a) => a.id !== "other" && a.method !== "account");
    apps.value = [...list].sort((a, b) => rank(a) - rank(b));
    if (props.preset) picked.value = apps.value.find((a) => a.id === props.preset) ?? null;
  } catch (e) {
    toast(e instanceof Error ? e.message : String(e), "error");
    apps.value = apps.value ?? [];
  } finally {
    busy.value = false;
  }
}
onMounted(detect);

function statusText(a: AppStatus): string {
  if (a.in_use) return t("apps.inUse", { time: relTime(a.last_seen) });
  if (a.connected) return t("wiz.connected");
  if (a.installed) return t("wiz.installed");
  return t("wiz.notInstalled");
}

async function writeConfig() {
  const a = picked.value;
  if (!a || busy.value) return;
  step.value = 2;
  busy.value = true;
  result.value = null;
  try {
    const res = await api.connectApp(a.id);
    result.value = res.result;
    picked.value = res.app;
    if (res.result.status === "done") {
      emit("connected", a.id);
      await refresh();
      step.value = 3;
      void runTest();
    }
  } catch (e) {
    result.value = {
      status: "error", message: e instanceof Error ? e.message : String(e),
      changed: false, restart: false, path: null, snippet: null, link: null, steps: [],
    };
  } finally {
    busy.value = false;
  }
}

async function runTest() {
  const a = picked.value;
  if (!a || testing.value) return;
  testing.value = true;
  try {
    const cat = await api.apps();
    after.value = cat.apps.find((x) => x.id === a.id) ?? null;
    await refresh();
  } catch {
    /* keep what we had */
  } finally {
    testing.value = false;
  }
}

function toTest() {
  step.value = 3;
  void runTest();
}

const wrote = computed(() => result.value?.status === "done" || result.value?.status === "manual");
const seen = computed(() => !!after.value?.connected && !after.value?.broken);
const used = computed(() => !!after.value?.in_use);
const manual = computed(() => result.value?.status === "manual");

/** WorkBuddy and friends need a Trust click inside the app before the connector works. */
const trustStep = computed(() =>
  result.value?.steps.find((s) => /trust|信任/i.test(s)) ?? null,
);
const otherSteps = computed(() =>
  (result.value?.steps ?? []).filter((s) => s !== trustStep.value),
);

const CHECKS = computed(() => [
  { id: "write", ok: wrote.value, label: t("wiz.check.write") },
  { id: "seen", ok: seen.value, label: t("wiz.check.seen") },
  { id: "used", ok: used.value, label: t("wiz.check.used") },
]);
</script>

<template>
  <ModalDialog :title="t('wiz.title')" wide @close="emit('close')">
    <div class="space-y-4" data-test="connect-wizard">
      <ol class="grid grid-cols-3 gap-2" :aria-label="t('wiz.steps')">
        <li v-for="n in STEPS" :key="n" class="space-y-1.5">
          <div class="h-1 rounded-full" :class="n === step ? 'bg-accent' : n < step ? 'bg-accent/35' : 'bg-fill-strong'" />
          <span class="block truncate text-xs" :class="n === step ? 'font-semibold text-ink' : 'text-muted'">{{ t(`wiz.step.${n}`) }}</span>
        </li>
      </ol>

      <!-- 1. detect -->
      <section v-if="step === 1" class="space-y-3">
        <p class="text-[13px] text-muted">{{ t("wiz.detectLead") }}</p>
        <div v-if="!apps" class="card px-4 py-6 text-center text-sm text-muted">{{ t("common.loading") }}</div>
        <div v-else class="card max-h-[300px] divide-y divide-sep overflow-y-auto">
          <button
            v-for="a in apps"
            :key="a.id"
            type="button"
            class="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-hover"
            :class="picked?.id === a.id ? 'bg-accent-soft' : ''"
            :aria-pressed="picked?.id === a.id"
            :data-test="`wiz-app-${a.id}`"
            @click="picked = a"
          >
            <span
              class="flex size-[30px] shrink-0 items-center justify-center rounded-lg text-xs font-semibold"
              :class="picked?.id === a.id ? 'bg-accent text-white' : 'bg-fill text-ink-2'"
              aria-hidden="true"
            >{{ picked?.id === a.id ? "✓" : a.name.slice(0, 1) }}</span>
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-semibold">{{ a.name }}</span>
              <span class="block truncate text-xs text-muted">{{ statusText(a) }}</span>
            </span>
            <span v-if="a.method === 'manual'" class="chip">{{ t("wiz.manualTag") }}</span>
          </button>
        </div>
        <div class="flex items-center justify-between gap-2">
          <button type="button" class="btn btn-sm" :disabled="busy" @click="detect">
            <AppIcon name="refresh" :size="14" />{{ t("wiz.redetect") }}
          </button>
          <div class="flex gap-2">
            <button type="button" class="btn" @click="emit('close')">{{ t("common.cancel") }}</button>
            <button type="button" class="btn btn-primary" :disabled="!picked || busy" data-test="wiz-next" @click="writeConfig">
              {{ t("wiz.write") }}<AppIcon name="arrowRight" :size="14" />
            </button>
          </div>
        </div>
      </section>

      <!-- 2. write config -->
      <section v-else-if="step === 2" class="space-y-3">
        <div v-if="busy" class="card flex items-center gap-3 px-4 py-4 text-sm" role="status" aria-live="polite">
          <span class="spinner" aria-hidden="true" />
          <span>{{ t("wiz.writing", { name: picked?.name ?? "" }) }}</span>
        </div>
        <template v-else-if="result">
          <div v-if="result.status === 'error'" class="notice notice-danger text-danger-ink">{{ result.message }}</div>
          <template v-else>
            <p class="flex items-start gap-2 text-sm">
              <AppIcon name="check" :size="16" class="mt-0.5 shrink-0 text-accent" />
              <span>{{ result.message || t("wiz.wrote", { name: picked?.name ?? "" }) }}</span>
            </p>
            <p v-if="result.path" class="font-mono text-xs break-all text-muted">{{ result.path }}</p>
            <div v-if="result.snippet" class="space-y-1.5">
              <p class="text-[13px] text-muted">{{ t("apps.pasteInto") }}</p>
              <div class="relative rounded-[10px] bg-surface shadow-[0_0_0_1px_var(--color-ring)]">
                <pre class="max-h-48 overflow-auto px-3.5 py-3 pr-20 font-mono text-xs leading-relaxed break-all whitespace-pre-wrap">{{ result.snippet }}</pre>
              </div>
            </div>
            <div v-if="trustStep" class="notice notice-wait items-start" role="alert" data-test="wiz-trust">
              <AppIcon name="info" :size="15" class="mt-px shrink-0" />
              <div class="min-w-0 space-y-0.5">
                <p class="font-semibold">{{ t("wiz.trustLabel") }}</p>
                <p>{{ trustStep }}</p>
              </div>
            </div>
            <ul v-if="otherSteps.length" class="space-y-1 text-[13px] text-muted">
              <li v-for="(s, i) in otherSteps" :key="i" class="flex gap-2"><span class="text-accent">{{ i + 1 }}.</span><span>{{ s }}</span></li>
            </ul>
          </template>
          <div class="flex justify-end gap-2">
            <button type="button" class="btn" @click="emit('close')">{{ t("common.cancel") }}</button>
            <button v-if="result.status === 'error'" type="button" class="btn btn-primary" :disabled="busy" @click="writeConfig">
              {{ t("wiz.retry") }}
            </button>
            <button v-else type="button" class="btn btn-primary" data-test="wiz-test" @click="toTest">
              {{ manual ? t("wiz.pasted") : t("wiz.toTest") }}<AppIcon name="arrowRight" :size="14" />
            </button>
          </div>
        </template>
      </section>

      <!-- 3. test connection -->
      <section v-else class="space-y-3">
        <div v-if="trustStep" class="notice notice-wait items-start" role="alert" data-test="wiz-trust-final">
          <AppIcon name="info" :size="15" class="mt-px shrink-0" />
          <div class="min-w-0 space-y-0.5">
            <p class="font-semibold">{{ t("wiz.trustLabel") }}</p>
            <p>{{ trustStep }}</p>
          </div>
        </div>
        <p class="text-[13px] text-muted">{{ t("wiz.testLead", { name: picked?.name ?? "" }) }}</p>
        <ul class="card divide-y divide-sep">
          <li v-for="c in CHECKS" :key="c.id" class="flex items-center gap-3 px-4 py-2.5 text-sm" :data-test="`wiz-check-${c.id}`">
            <span
              class="flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
              :class="c.ok ? 'bg-accent-soft text-accent' : 'bg-fill text-muted'"
              aria-hidden="true"
            >{{ c.ok ? "✓" : "·" }}</span>
            <span :class="c.ok ? '' : 'text-muted'">{{ c.label }}</span>
          </li>
        </ul>
        <p v-if="!used" class="text-[13px] text-muted">{{ t("wiz.testHint", { name: picked?.name ?? "" }) }}</p>
        <div class="flex items-center justify-between gap-2">
          <button type="button" class="btn btn-sm" :disabled="testing" data-test="wiz-recheck" @click="runTest">
            <AppIcon name="refresh" :size="14" />{{ testing ? t("wiz.checking") : t("wiz.redetect") }}
          </button>
          <button type="button" class="btn btn-primary" @click="emit('close')">{{ t("apps.done") }}</button>
        </div>
      </section>
    </div>
  </ModalDialog>
</template>
