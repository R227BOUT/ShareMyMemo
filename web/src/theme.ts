// ShareMyMemo (2026): quick appearance toggle shared by the sidebar button and the Settings sheet.
import { computed, ref } from "vue";
import { native, shell, type Appearance } from "./desktop";
import { t } from "./i18n";
import { toast } from "./store";

export const appearance = ref<Appearance>("system");

const mq = typeof window !== "undefined" && typeof window.matchMedia === "function"
  ? window.matchMedia("(prefers-color-scheme: dark)")
  : null;
const systemDark = ref(!!mq?.matches);
mq?.addEventListener?.("change", (e) => (systemDark.value = e.matches));

/** Apply the explicit choice to <html data-theme>; "system" leaves it to prefers-color-scheme in CSS. */
function syncDom() {
  if (typeof document === "undefined") return;
  const el = document.documentElement;
  if (appearance.value === "dark" || appearance.value === "light") el.dataset.theme = appearance.value;
  else delete el.dataset.theme;
}
syncDom();

/** Whether the panel is showing the dark theme right now. */
export const isDark = computed(
  () => appearance.value === "dark" || (appearance.value === "system" && systemDark.value),
);

export async function loadAppearance() {
  if (!native) return;
  try {
    const s = await shell.settings();
    if (s?.appearance) {
      appearance.value = s.appearance;
      syncDom();
    }
  } catch {
    // keep the default; the panel CSS already follows the system
  }
}

export async function setAppearance(a: Appearance) {
  await shell.setAppearance(a);
  appearance.value = a;
  syncDom();
}

/** Flip between dark and light (an explicit choice; Settings can still go back to "follow system"). */
export async function toggleAppearance() {
  const next: Appearance = isDark.value ? "light" : "dark";
  try {
    await setAppearance(next);
    toast(next === "dark" ? t("theme.darkOn") : t("theme.lightOn"));
  } catch (e) {
    toast(e instanceof Error ? e.message : String(e), "error");
  }
}
