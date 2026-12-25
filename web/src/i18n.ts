// Modified by ShareMyMemo (2026): native reactive zh-CN/en i18n split into locales/, locale-aware dates and
// display-layer default topic/group mapping (never mutates files in the user's vault).
import { computed, ref } from "vue";
import { desktop } from "./desktop";
import en from "./locales/en";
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

/** Active language tag for API calls (X-OpenMyMemo-Lang). */
export function currentApiLang(): Lang {
  return lang.value;
}

export function t(key: string, params: Record<string, string | number> = {}): string {
  const table = lang.value === "zh-CN" ? zhCN : en;
  const text = table[key] ?? en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, k: string) => String(params[k] ?? ""));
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

export function assistantPlace(): string {
  return t(desktop ? "ast.where" : "ast.where.web");
}

/** Pluralised copy: `${key}.one` for one, `${key}.other` otherwise; `{n}` is filled in. */
export function tn(key: string, n: number, params: Record<string, string | number> = {}): string {
  return t(`${key}.${n === 1 ? "one" : "other"}`, { ...params, n });
}

/** What the person answered in the app that proposed a change, when OpenMyMemo asked there (product-design.md §22). */
export function askedNote(p: { asked_at?: string | null; answer?: string | null; status: string; connector_name: string }): string | null {
  if (!p.asked_at) return null;
  const app = p.connector_name;
  if (p.answer === "accept") return t(p.status === "pending" ? "chg.askChanged" : "chg.askAccepted", { app });
  if (p.answer === "decline") return t("chg.askDeclined", { app });
  return p.status === "pending" ? t("chg.askOpen", { app }) : null;
}

export function sourceLabel(source: string): string {
  if (source === "user" || source === "file") return t(`source.${source}`);
  const [type, name] = source.split(":");
  if (type === "import") return t("source.import", { name: prettyName(name) });
  return prettyName(name ?? source);
}

const NAMES: Record<string, string> = {
  chatgpt: "ChatGPT", claude: "Claude", gemini: "Gemini", mem0: "Mem0", json: "JSON", markdown: "Markdown", text: "Text",
  "claude-code": "Claude Code", codex: "Codex", "gemini-cli": "Gemini CLI", cursor: "Cursor", windsurf: "Windsurf",
  cline: "Cline", copilot: "GitHub Copilot", kiro: "Kiro", file: "memory files",
};

export function prettyName(id: string): string {
  if (id === "file" && lang.value === "zh-CN") return "记忆文件";
  if (id === "text" && lang.value === "zh-CN") return "文本";
  return NAMES[id] ?? id;
}

/** "Claude Desktop", "Claude Desktop and Cursor", "A, B and C" (中文用「、」与「和」)。 */
export function listNames(names: string[]): string {
  if (names.length < 2) return names.join("");
  if (lang.value === "zh-CN") return `${names.slice(0, -1).join("、")}和${names[names.length - 1]}`;
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function relTime(iso: string | null): string {
  if (!iso) return t("common.never");
  const locale = lang.value;
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return rtf.format(-Math.round(diff), "second");
  if (diff < 3600) return rtf.format(-Math.round(diff / 60), "minute");
  if (diff < 86400) return rtf.format(-Math.round(diff / 3600), "hour");
  if (diff < 86400 * 30) return rtf.format(-Math.round(diff / 86400), "day");
  return new Date(iso).toLocaleDateString(locale);
}

/** A local calendar day as YYYY-MM-DD, for grouping. */
export function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** "Today", "Yesterday" or e.g. "Mon, Oct 5" (with the year when it isn't this year). */
export function dayLabel(key: string): string {
  const now = new Date();
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (key === dayKey(now.toISOString())) return t("chg.today");
  if (key === dayKey(yesterday.toISOString())) return t("chg.yesterday");
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(lang.value, {
    weekday: "short", month: "short", day: "numeric", year: y === now.getFullYear() ? undefined : "numeric",
  });
}
