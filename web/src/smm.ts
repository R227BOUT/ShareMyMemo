// Modified by ShareMyMemo (2026): new module: language state, brand text override and display-layer zh mapping.
// Kept separate from upstream web/src/i18n.ts so upstream string/helper updates merge cleanly.
import { computed, ref } from "vue";
import enExtra from "./locales/en-extra";
import zhCN from "./locales/zh-CN";
import { GROUPS_ZH, TOPICS_ZH } from "./locales/topics";

export type LangMode = "auto" | "zh-CN" | "en";
export type Lang = "zh-CN" | "en";

const STORAGE_KEY = "sharemymemo.lang";

function readStoredMode(): LangMode {
  try {
    const v = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (v === "auto" || v === "zh-CN" || v === "en") return v;
  } catch {
    // storage disabled (private mode / tests): fall back to auto
  }
  return "auto";
}

function systemLang(): Lang {
  const nav = typeof navigator !== "undefined" ? navigator.language || "" : "";
  return nav.toLowerCase().startsWith("zh") ? "zh-CN" : "en";
}

export const langMode = ref<LangMode>(readStoredMode());
export const lang = computed<Lang>(() => (langMode.value === "auto" ? systemLang() : langMode.value));

function applyHtmlLang() {
  if (typeof document !== "undefined") document.documentElement.lang = lang.value;
}
applyHtmlLang();

/** Switch interface language: "auto" follows the OS/browser, persisted in localStorage. */
export function setLangMode(mode: LangMode): void {
  langMode.value = mode;
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, mode);
  } catch {
    // ignore storage failures
  }
  applyHtmlLang();
}

/** True on macOS: shortcut hints show ⌘ there and Ctrl on Windows/Linux (ShareMyMemo 2026). */
export const macKeys: boolean =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");

/** Active language tag for API calls (X-OpenMyMemo-Lang). */
export function currentApiLang(): Lang {
  return lang.value;
}

/** ShareMyMemo-only strings (en-extra.ts) and the full Chinese table (zh-CN.ts). */
export const extraStrings: Record<Lang, Record<string, string>> = { en: enExtra, "zh-CN": zhCN };

/** Visible product name override: upstream English strings say OpenMyMemo; keep the upstream Cloud name intact. */
export function brandText(text: string): string {
  return text.replace(/\bOpenMyMemo\b(?! Cloud)/g, "ShareMyMemo");
}

/** Default group label mapped at display time (custom user-renamed groups pass through unchanged). */
export function groupTitle(groupOrName: { id?: string; name?: string } | string | undefined): string {
  if (!groupOrName) return "";
  const obj = typeof groupOrName === "string" ? null : groupOrName;
  const id = obj?.id;
  const name = typeof groupOrName === "string" ? groupOrName : obj?.name;
  const byId = id ? GROUPS_ZH[id] : undefined;
  if (byId) return lang.value === "zh-CN" ? byId.zh : byId.en;
  const byEn = Object.values(GROUPS_ZH).find((g) => g.en === name);
  if (byEn) return lang.value === "zh-CN" ? byEn.zh : byEn.en;
  return name ?? id ?? "";
}

/** Topic title in the active language only when the stored title is still the untouched default title. */
export function topicDisplayTitle(slug: string, storedTitle: string | null | undefined): string {
  const def = TOPICS_ZH[slug];
  if (def && lang.value === "zh-CN" && (!storedTitle || storedTitle === def.en || storedTitle === def.zh)) {
    return def.zh;
  }
  return storedTitle || slug;
}

/** Topic description mapped at display time when the stored description is still the default text. */
export function topicDisplayDesc(slug: string, storedDesc: string | null | undefined): string {
  const def = TOPICS_ZH[slug];
  if (def && lang.value === "zh-CN" && (!storedDesc || storedDesc === def.enDesc || storedDesc === def.zhDesc)) {
    return def.zhDesc;
  }
  return storedDesc || "";
}
