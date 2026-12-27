import { computed, ref, watch, type Ref } from "vue";
import { api, type Kind, type Memory } from "./api";
import { listNames, sourceLabel, tn } from "./i18n";
import { connectorName, pending, store, topicTitle } from "./store";

/** The Memories screen's filters and grouping, shared by the web layout and the Mac layout. */
export type Status = "active" | "pending" | "review" | "archived";

export const srcLabel = (s: string) => (s.startsWith("connector:") ? connectorName(s.slice(10)) : sourceLabel(s));
/** Filter key for a memory's source: each app and each import on its own, everything else is "Me". */
export const sourceKey = (s: string) => (s.startsWith("connector:") || s.startsWith("import:") ? s : "user");

/** The banner on the overview: changes not looked at yet, then what waits for a decision. */
export const banner = computed(() => {
  const changed = store.unreviewed.length;
  const waiting = pending.value.length;
  if (!changed && !waiting) return "";
  const who = listNames([...new Set([...store.unreviewed, ...pending.value].map((p) => p.connector_name))]);
  if (!changed) return tn("mem.banner.pending", waiting, { who });
  return tn("mem.banner.unreviewed", changed, { who }) + (waiting ? tn("mem.banner.andWaiting", waiting) : "");
});

/** How long the search box waits after typing before asking the server (search by meaning, §17.4). */
export const SEARCH_DELAY = 250;

/** ShareMyMemo (2026): how many rows a list shows before "Show more". A vault that has been in use for a
 *  year holds thousands of memories, and every row is a component with its own dropdowns: rendering them all
 *  at once made the first paint slow and scrolling stutter. Groups keep their members together, so a topic
 *  with 900 memories shows its first `visiblePerGroup` rows and one button for the rest. */
export const ROWS_PER_GROUP = 120;

/**
 * ShareMyMemo (2026): a few Chinese word pairs a plain substring search misses — 沪 / 上海, 咖啡因 / 咖啡,
 * 手机 / 电话. Only words that are genuinely interchangeable for *finding* a memory; nothing here rewrites
 * a memory, it only widens what the search box matches. Each group matches the whole group.
 */
const SYNONYMS: string[][] = [
  ["上海", "沪", "申城"], ["北京", "京", "帝都"], ["广州", "羊城", "穗"], ["深圳", "鹏城"],
  ["杭州", "杭"], ["成都", "蓉城"], ["重庆", "渝"], ["南京", "宁"], ["武汉", "汉"],
  ["西安", "长安"], ["香港", "港"], ["台湾", "台"], ["澳门", "澳"],
  ["咖啡因", "咖啡"], ["茶", "喝茶"], ["失眠", "睡不着", "睡眠"], ["早睡", "作息", "睡眠"],
  ["手机", "电话", "号码"], ["邮箱", "邮件", "email", "mail"], ["生日", "出生"],
  ["公司", "单位", "工作"], ["老板", "领导", "上级"], ["同事", "队友"],
  ["老婆", "妻子", "太太"], ["老公", "丈夫", "先生"], ["孩子", "小孩", "娃"],
  ["爸爸", "父亲", "老爸"], ["妈妈", "母亲", "老妈"],
  ["过敏", "忌口", "不能吃"], ["素食", "吃素", "不吃肉"], ["健身", "锻炼", "运动"],
  ["过敏源", "过敏"], ["猫", "猫咪", "喵"], ["狗", "狗狗", "汪"],
  ["写字", "写作", "码字"], ["小说", "网文"], ["客户", "甲方", "客户方"],
];

/** The query expanded by the words it shares a group with, so "沪" also finds "上海". */
export function searchTerms(query: string): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const out = new Set<string>([q]);
  for (const group of SYNONYMS) {
    if (group.some((w) => w === q || q.includes(w) || w.includes(q))) {
      for (const w of group) out.add(w);
    }
  }
  return [...out];
}

/** Whether a memory's text matches the query as typed or through one of its synonyms. */
export function textMatch(content: string, query: string): boolean {
  const text = content.toLowerCase();
  return searchTerms(query).some((term) => text.includes(term));
}

export function useMemoryList(topic: Ref<string | null>) {
  const kind = ref<Kind | null>(null);
  const source = ref<string | null>(null);
  const status = ref<Status>("active");
  const query = ref("");
  const archived = ref<Memory[]>([]);
  /** The server's ranking for the current query when it searches by meaning (memory id → rank); null when it
   * doesn't (no embedding index), and the box filters by text as it always has. */
  const ranked = ref<Map<string, number> | null>(null);
  let searchTimer: ReturnType<typeof setTimeout> | null = null;
  let searchSeq = 0;

  watch(query, (q) => {
    if (searchTimer) clearTimeout(searchTimer);
    const text = q.trim();
    const seq = ++searchSeq;
    if (!text) {
      ranked.value = null;
      return;
    }
    searchTimer = setTimeout(async () => {
      try {
        const found = await api.search(text);
        if (seq !== searchSeq) return; // a newer query was typed meanwhile
        ranked.value = found.mode === "keyword" ? null : new Map(found.results.map((r, i) => [r.id, i]));
      } catch {
        if (seq === searchSeq) ranked.value = null;
      }
    }, SEARCH_DELAY);
  });

  watch(status, async (v) => {
    if (v === "archived") archived.value = await api.memories("archived");
  });

  const counts = computed(() => {
    const kinds: Record<string, number> = {};
    const sources: Record<string, number> = {};
    for (const m of store.memories) {
      if (topic.value && m.topic !== topic.value) continue;
      kinds[m.kind] = (kinds[m.kind] ?? 0) + 1;
      const key = sourceKey(m.source);
      sources[key] = (sources[key] ?? 0) + 1;
    }
    return { kinds, sources };
  });

  const reviewDue = computed(() => store.memories.filter((m) => m.review_due));
  const topicPending = computed(() => pending.value.filter((p) => !topic.value || p.topic === topic.value));

  function matches(m: Memory) {
    if (topic.value && m.topic !== topic.value) return false;
    if (kind.value && m.kind !== kind.value) return false;
    if (source.value && sourceKey(m.source) !== source.value) return false;
    const q = query.value.trim();
    return !q || textMatch(m.content, q) || !!ranked.value?.has(m.id);
  }

  const visible = computed(() => {
    const base = status.value === "archived" ? archived.value : status.value === "review" ? reviewDue.value : store.memories;
    const rows = base.filter(matches);
    const rank = ranked.value;
    if (!rank || !query.value.trim()) return rows;
    // Best match first; what only the text filter found keeps its place after the ranked ones.
    const at = (m: Memory) => rank.get(m.id) ?? rank.size + rows.indexOf(m);
    return [...rows].sort((a, b) => at(a) - at(b));
  });

  /** Groups whose "Show more" was clicked: a big topic is cut off at ROWS_PER_GROUP until the reader asks
   *  for the rest. Cleared whenever the filters change, so a new search starts from the top again. */
  const expanded = ref<Set<string>>(new Set());
  const showMore = (key: string) => {
    expanded.value = new Set(expanded.value).add(key);
  };

  /** Group rows by topic (all topics view) or by section (single topic view). */
  const groups = computed(() => {
    const out: { key: string; title: string; items: Memory[]; total: number; more: number }[] = [];
    for (const m of visible.value) {
      const key = topic.value ? m.section ?? "" : m.topic;
      let g = out.find((x) => x.key === key);
      if (!g) {
        g = { key, title: topic.value ? m.section ?? "" : topicTitle(m.topic), items: [], total: 0, more: 0 };
        out.push(g);
      }
      g.total += 1;
      if (expanded.value.has(key) || g.items.length < ROWS_PER_GROUP) g.items.push(m);
    }
    for (const g of out) g.more = g.total - g.items.length;
    return out;
  });

  const filtered = computed(() => !!(kind.value || source.value || query.value.trim() || status.value !== "active"));

  function clearFilters() {
    kind.value = null;
    source.value = null;
    query.value = "";
    ranked.value = null;
    status.value = "active";
  }

  // A filter change starts every group from the top again; the rows it was showing are no longer the rows.
  watch([kind, source, status, topic], () => {
    expanded.value = new Set();
  });

  return {
    kind, source, status, query, archived, counts, reviewDue, topicPending, visible, groups, filtered, clearFilters,
    showMore,
  };
}
