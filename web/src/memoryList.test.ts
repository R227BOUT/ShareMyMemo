import { flushPromises } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ref } from "vue";
import type { Memory } from "./api";
import { ROWS_PER_GROUP, SEARCH_DELAY, searchTerms, textMatch, useMemoryList } from "./memoryList";
import { store } from "./store";

const { api } = vi.hoisted(() => ({ api: { search: vi.fn(), memories: vi.fn() } }));
vi.mock("./api", () => ({ api }));

const mem = (id: string, content: string): Memory => ({
  id, content, topic: "interests", section: null, kind: "fact", source: "user", last_actor: "user", created_at: "",
  updated_at: "", version: 1, status: "active", pinned: false, private: false, effective_private: false, until: null,
  review_due: false, evidence: null, archived_at: null,
});

describe("the search box", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    store.memories = [mem("bass1", "Plays bass in a band"), mem("tea01", "Prefers tea over coffee"), mem("run01", "Runs at 6")];
  });
  afterEach(() => vi.useRealTimers());

  it("filters by text when the server has no index, as before", async () => {
    api.search.mockResolvedValue({ mode: "keyword", results: [] });
    const list = useMemoryList(ref(null));
    list.query.value = "bass";
    await vi.advanceTimersByTimeAsync(SEARCH_DELAY + 10);
    await flushPromises();
    expect(api.search).toHaveBeenCalledWith("bass");
    expect(list.visible.value.map((m) => m.id)).toEqual(["bass1"]);
  });

  it("finds by meaning and puts the best match first when search by meaning is on", async () => {
    api.search.mockResolvedValue({ mode: "hybrid", results: [{ id: "tea01", score: 3, match: "meaning" }] });
    const list = useMemoryList(ref(null));
    list.query.value = "what do I drink";
    expect(list.visible.value).toEqual([]); // until the server answers
    await vi.advanceTimersByTimeAsync(SEARCH_DELAY + 10);
    await flushPromises();
    expect(list.visible.value.map((m) => m.id)).toEqual(["tea01"]);
    list.clearFilters();
    expect(list.visible.value).toHaveLength(3);
  });

  it("ignores an answer to an older query", async () => {
    let answer: (v: unknown) => void = () => {};
    api.search.mockReturnValueOnce(new Promise((r) => (answer = r)))
      .mockResolvedValueOnce({ mode: "keyword", results: [] });
    const list = useMemoryList(ref(null));
    list.query.value = "drink";
    await vi.advanceTimersByTimeAsync(SEARCH_DELAY + 10);
    list.query.value = "bass";
    await vi.advanceTimersByTimeAsync(SEARCH_DELAY + 10);
    answer({ mode: "hybrid", results: [{ id: "tea01", score: 1, match: "meaning" }] });
    await flushPromises();
    expect(list.visible.value.map((m) => m.id)).toEqual(["bass1"]);
  });
});

describe("the search box finds a memory through plain Chinese synonyms", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    store.memories = [
      { ...mem("sh01", "Lives in 上海"), id: "sh01" } as Memory,
      { ...mem("co01", "Runs on 咖啡因 in the morning"), id: "co01" } as Memory,
      { ...mem("ph01", "电话是 138xxxx"), id: "ph01" } as Memory,
    ];
  });
  afterEach(() => vi.useRealTimers());

  it("expands a query with the words it shares a group with", () => {
    expect(searchTerms("沪")).toContain("上海");
    expect(searchTerms("咖啡因")).toContain("咖啡");
    expect(searchTerms("手机")).toContain("电话");
    // an unrelated word stays itself
    expect(searchTerms("编译器")).toEqual(["编译器"]);
  });

  it("matches 沪 against a memory written as 上海", async () => {
    api.search.mockResolvedValue({ mode: "keyword", results: [] });
    const list = useMemoryList(ref(null));
    list.query.value = "沪";
    await vi.advanceTimersByTimeAsync(SEARCH_DELAY + 10);
    await flushPromises();
    expect(list.visible.value.map((m) => m.id)).toEqual(["sh01"]);
  });

  it("matches 手机 against a memory that says 电话", async () => {
    api.search.mockResolvedValue({ mode: "keyword", results: [] });
    const list = useMemoryList(ref(null));
    list.query.value = "手机";
    await vi.advanceTimersByTimeAsync(SEARCH_DELAY + 10);
    await flushPromises();
    expect(list.visible.value.map((m) => m.id)).toEqual(["ph01"]);
  });

  it("textMatch is case-insensitive and still does plain substrings", () => {
    expect(textMatch("Lives in 上海", "上海")).toBe(true);
    expect(textMatch("Lives in 上海", "SH")).toBe(false);
    expect(textMatch("Lives in SHANGHAI", "shanghai")).toBe(true);
  });
});

describe("a big topic is shown in batches", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const rows: Memory[] = [];
    for (let i = 0; i < ROWS_PER_GROUP + 5; i++) rows.push({ ...mem(`m${i}`, `note ${i}`), id: `m${i}` } as Memory);
    store.memories = rows;
  });

  it("cuts the group at ROWS_PER_GROUP and offers the rest", () => {
    const list = useMemoryList(ref(null));
    const g = list.groups.value[0];
    expect(g.items).toHaveLength(ROWS_PER_GROUP);
    expect(g.total).toBe(ROWS_PER_GROUP + 5);
    expect(g.more).toBe(5);
  });

  it("shows the rest after showMore, keeping the count", () => {
    const list = useMemoryList(ref(null));
    list.showMore(list.groups.value[0].key);
    const g = list.groups.value[0];
    expect(g.items).toHaveLength(ROWS_PER_GROUP + 5);
    expect(g.more).toBe(0);
  });

  it("a filter change starts the group from the top again", async () => {
    const list = useMemoryList(ref(null));
    list.showMore(list.groups.value[0].key);
    expect(list.groups.value[0].more).toBe(0);
    list.kind.value = "fact";
    await flushPromises();
    expect(list.groups.value[0].more).toBe(5); // a new filter starts from the first page again
    list.clearFilters();
    await flushPromises();
    expect(list.groups.value[0].more).toBe(5);
  });
});
