// ShareMyMemo (2026): cleaning up a vault that grew to hundreds of memories used to mean one row at a time.
// These pin the selection rules that matter: what is picked, what "select all" means, and that a batch goes to
// the server in one request and reports what did not go through.
import { flushPromises } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ref } from "vue";
import type { Memory } from "./api";
import { useSelection } from "./selection";
import { store } from "./store";

const { api } = vi.hoisted(() => ({
  api: { batchMemories: vi.fn(), memories: vi.fn(), state: vi.fn(), score: vi.fn() },
}));
vi.mock("./api", () => ({ api }));

const mem = (id: string): Memory => ({
  id, content: `note ${id}`, topic: "interests", section: null, kind: "fact", source: "user", last_actor: "user",
  created_at: "", updated_at: "", version: 1, status: "active", pinned: false, private: false,
  effective_private: false, until: null, review_due: false, evidence: null, archived_at: null,
});

describe("picking several memories", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    store.memories = [mem("a"), mem("b"), mem("c")];
    store.toast = null;
  });

  it("counts what is picked and selects exactly the rows shown", () => {
    const rows = ref([mem("a"), mem("b")]);
    const sel = useSelection(rows);
    sel.toggle("a", true);
    expect(sel.count.value).toBe(1);
    sel.selectAll();
    expect([...sel.picked.value].sort()).toEqual(["a", "b"]);
    expect(sel.allPicked.value).toBe(true);
    sel.selectAll(false);
    expect(sel.count.value).toBe(0);
  });

  it("never selects a memory a filter hides", () => {
    const rows = ref([mem("a")]); // "b" and "c" are filtered out
    const sel = useSelection(rows);
    sel.selectAll();
    expect([...sel.picked.value]).toEqual(["a"]);
  });

  it("drops the picks when the filter changes", async () => {
    const filter = ref<string | null>(null);
    const sel = useSelection(ref([mem("a"), mem("b")]), [filter]);
    sel.selectAll();
    expect(sel.count.value).toBe(2);
    filter.value = "fact";
    await flushPromises();
    expect(sel.count.value).toBe(0);
  });

  it("sends one request for the batch and says how it went", async () => {
    api.batchMemories.mockResolvedValue({ done: ["a", "b"], failed: [] });
    const sel = useSelection(ref([mem("a"), mem("b")]));
    sel.selectAll();
    await sel.run("archive");
    expect(api.batchMemories).toHaveBeenCalledWith({ ids: ["a", "b"], action: "archive" });
    expect(store.toast?.text).toContain("2");
    expect(sel.count.value).toBe(0); // selection cleared after the action
    expect(sel.selecting.value).toBe(false);
  });

  it("tells the reader which ones failed instead of pretending all went through", async () => {
    api.batchMemories.mockResolvedValue({ done: ["a"], failed: [{ id: "b", error: "gone" }] });
    const sel = useSelection(ref([mem("a"), mem("b")]));
    sel.selectAll();
    await sel.run("delete");
    expect(store.toast?.kind).toBe("error");
    expect(store.toast?.text).toContain("1");
  });

  it("does nothing with an empty selection", async () => {
    const sel = useSelection(ref([mem("a")]));
    await sel.run("archive");
    expect(api.batchMemories).not.toHaveBeenCalled();
  });

  it("keeps the selection when the request itself fails, so the click can be retried", async () => {
    api.batchMemories.mockRejectedValue(new Error("offline"));
    const sel = useSelection(ref([mem("a")]));
    sel.selectAll();
    await sel.run("archive");
    expect(store.toast?.kind).toBe("error");
    expect(sel.count.value).toBe(1);
  });
});