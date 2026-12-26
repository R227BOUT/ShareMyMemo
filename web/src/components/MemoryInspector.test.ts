// Modified by ShareMyMemo (2026): test for the two-step permanent delete.
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, ref } from "vue";
import type { Memory } from "../api";
import { store } from "../store";
import MemoryInspector from "./MemoryInspector.vue";

const { api } = vi.hoisted(() => ({
  api: {
    history: vi.fn(async () => []),
    deleteMemory: vi.fn(async (id: string) => ({ deleted: true, id })),
    patchMemory: vi.fn(async (_id: string, body: { content?: string }) => ({ ...memory("A"), ...body, version: 3 })),
    // refresh() after a write
    state: vi.fn(async () => null),
    memories: vi.fn(async () => []),
    proposals: vi.fn(async () => []),
    connectors: vi.fn(async () => []),
  },
}));
vi.mock("../api", () => ({ api }));

function memory(content: string, extra: Partial<Memory> = {}): Memory {
  return {
    id: "m1", content, topic: "work", section: null, kind: "fact", source: "user", last_actor: "user",
    created_at: "2026-10-01T00:00:00Z", updated_at: "2026-10-01T00:00:00Z", version: 1, status: "active",
    pinned: false, private: false, effective_private: false, until: null, review_due: false, evidence: null,
    archived_at: null, ...extra,
  };
}

/** What a refresh does when another app changed the memory: the parent passes the new version down. */
const changedElsewhere = (content: string) => memory(content, { version: 2, last_actor: "connector:cursor" });

describe("the inspector's text field", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.patchMemory.mockImplementation(async (_id: string, body: { content?: string }) => ({ ...memory("A"), ...body, version: 3 }));
    store.toast = null;
  });

  it("doesn't write anything back when the user only focused it", async () => {
    const w = mount(MemoryInspector, { props: { memory: memory("A") } });
    const field = w.get("textarea");
    await field.trigger("focus");
    await w.setProps({ memory: changedElsewhere("B") });
    expect((field.element as HTMLTextAreaElement).value).toBe("B"); // an untouched draft follows the vault
    await field.trigger("blur");
    await flushPromises();
    expect(api.patchMemory).not.toHaveBeenCalled();
  });

  it("keeps what the user typed when another app changes the memory meanwhile, and says so", async () => {
    const w = mount(MemoryInspector, { props: { memory: memory("A") } });
    const field = w.get("textarea");
    await field.trigger("focus");
    await field.setValue("A, in my words");
    await w.setProps({ memory: changedElsewhere("B") });
    expect((field.element as HTMLTextAreaElement).value).toBe("A, in my words");
    await field.trigger("blur");
    await flushPromises();
    expect(api.patchMemory).toHaveBeenCalledWith("m1", { content: "A, in my words" });
    expect(store.toast?.text).toContain("cursor changed this memory while you were typing");
  });

  it("writes an edit made without anyone else changing the memory", async () => {
    const w = mount(MemoryInspector, { props: { memory: memory("A") } });
    const field = w.get("textarea");
    await field.setValue("A2");
    await field.trigger("blur");
    await flushPromises();
    expect(api.patchMemory).toHaveBeenCalledWith("m1", { content: "A2" });
    expect(store.toast?.text ?? "").not.toContain("while you were typing");
  });

  it("keeps what the user types while an earlier save is still on its way", async () => {
    let finish: (m: Memory) => void = () => {};
    api.patchMemory.mockImplementationOnce(() => new Promise<Memory>((resolve) => (finish = resolve)));
    const w = mount(MemoryInspector, { props: { memory: memory("A") } });
    const field = w.get("textarea");
    await field.setValue("B");
    await field.trigger("blur"); // saving B…
    await field.trigger("focus");
    await field.setValue("C"); // …while the user goes on typing
    finish(memory("B", { version: 2 }));
    await flushPromises();
    await w.setProps({ memory: memory("B", { version: 2 }) }); // the refresh after the save
    expect((field.element as HTMLTextAreaElement).value).toBe("C");
    await field.trigger("blur");
    await flushPromises();
    expect(api.patchMemory).toHaveBeenLastCalledWith("m1", { content: "C" });
    expect(store.toast?.text ?? "").not.toContain("while you were typing"); // B was the user's own save
  });

  it("keeps text typed back to the original while a save is on its way, even if the refresh comes first", async () => {
    let finish: (m: Memory) => void = () => {};
    api.patchMemory.mockImplementationOnce(() => new Promise<Memory>((resolve) => (finish = resolve)));
    const w = mount(MemoryInspector, { props: { memory: memory("A") } });
    const field = w.get("textarea");
    await field.setValue("B");
    await field.trigger("blur"); // saving B…
    await field.trigger("focus");
    await field.setValue("A"); // …while the user types the old text back
    await w.setProps({ memory: memory("B", { version: 2 }) }); // the refresh lands before the save returns
    expect((field.element as HTMLTextAreaElement).value).toBe("A");
    finish(memory("B", { version: 2 }));
    await flushPromises();
    expect((field.element as HTMLTextAreaElement).value).toBe("A");
    await field.trigger("blur");
    await flushPromises();
    expect(api.patchMemory).toHaveBeenLastCalledWith("m1", { content: "A" });
    expect(store.toast?.text ?? "").not.toContain("while you were typing"); // B was the user's own save
  });

  it("saves text typed back to the original when the field is left again before the first save returns", async () => {
    let finish: (m: Memory) => void = () => {};
    api.patchMemory.mockImplementationOnce(() => new Promise<Memory>((resolve) => (finish = resolve)));
    const w = mount(MemoryInspector, { props: { memory: memory("A") } });
    const field = w.get("textarea");
    await field.setValue("B");
    await field.trigger("blur"); // saving B…
    await field.trigger("focus");
    await field.setValue("A");
    await field.trigger("blur"); // …and leaving the field with A before B is back
    await w.setProps({ memory: memory("B", { version: 2 }) }); // B's refresh
    expect((field.element as HTMLTextAreaElement).value).toBe("A");
    finish(memory("B", { version: 2 }));
    await flushPromises();
    expect(api.patchMemory).toHaveBeenCalledTimes(2);
    expect(api.patchMemory).toHaveBeenLastCalledWith("m1", { content: "A" }); // sent after B, so A wins
    expect((field.element as HTMLTextAreaElement).value).toBe("A");
  });

  it("saves the newer text even when the refresh hasn't reached the field when the first save returns", async () => {
    let finish: (m: Memory) => void = () => {};
    api.patchMemory.mockImplementationOnce(() => new Promise<Memory>((resolve) => (finish = resolve)));
    const w = mount(MemoryInspector, { props: { memory: memory("A") } });
    const field = w.get("textarea");
    await field.setValue("B");
    await field.trigger("blur");
    await field.setValue("A");
    await field.trigger("blur");
    finish(memory("B", { version: 2 })); // the field's memory still says A
    await flushPromises();
    expect(api.patchMemory).toHaveBeenLastCalledWith("m1", { content: "A" });
  });

  it("sends overlapping saves one at a time, the newest last", async () => {
    const pending: ((m: Memory) => void)[] = [];
    api.patchMemory.mockImplementation(() => new Promise<Memory>((resolve) => pending.push(resolve)));
    const w = mount(MemoryInspector, { props: { memory: memory("A") } });
    const field = w.get("textarea");
    await field.setValue("B");
    await field.trigger("blur");
    await field.setValue("C");
    await field.trigger("blur");
    await field.setValue("D");
    await field.trigger("blur");
    expect(pending).toHaveLength(1); // C and D wait for B; D replaces C
    pending[0](memory("B", { version: 2 }));
    await flushPromises();
    expect(api.patchMemory).toHaveBeenLastCalledWith("m1", { content: "D" });
    pending[1](memory("D", { version: 3 }));
    await flushPromises();
    expect(api.patchMemory).toHaveBeenCalledTimes(2);
    expect((field.element as HTMLTextAreaElement).value).toBe("D");
    await w.setProps({ memory: memory("D", { version: 3 }) });
    await field.trigger("blur");
    await flushPromises();
    expect(api.patchMemory).toHaveBeenCalledTimes(2); // D is saved and clean: nothing more to write
  });

  it("never lets an older edit land after a newer one when the user selects away and back", async () => {
    // Like MemoriesDesktopView: the inspector is keyed by the selected memory, so coming back remounts it.
    const selected = ref("m1");
    const memories: Record<string, Memory> = { m1: memory("A"), m2: memory("Other", { id: "m2" }) };
    const Parent = defineComponent(() => () => h(MemoryInspector, { key: selected.value, memory: memories[selected.value] }));
    let finish: (m: Memory) => void = () => {};
    api.patchMemory.mockImplementationOnce(() => new Promise<Memory>((resolve) => (finish = resolve)));
    const w = mount(Parent);

    await w.get("textarea").setValue("B");
    await w.get("textarea").trigger("blur"); // saving B…
    await w.get("textarea").setValue("C");
    await w.get("textarea").trigger("blur"); // …C waits behind it
    selected.value = "m2";
    await flushPromises();
    selected.value = "m1"; // a new inspector for the same memory
    await flushPromises();
    await w.get("textarea").setValue("D");
    await w.get("textarea").trigger("blur"); // D replaces C in the queue
    finish(memory("B", { version: 2 }));
    await flushPromises();

    expect(api.patchMemory.mock.calls.map(([, body]) => body.content)).toEqual(["B", "D"]);
  });

  it("keeps the user's text when a save fails, and tries again when the field is left again", async () => {
    api.patchMemory.mockImplementationOnce(async () => {
      throw new Error("Can't reach the local server");
    });
    const w = mount(MemoryInspector, { props: { memory: memory("A") } });
    const field = w.get("textarea");
    await field.setValue("B");
    await field.trigger("blur");
    await flushPromises();
    expect((field.element as HTMLTextAreaElement).value).toBe("B");
    await field.trigger("blur");
    await flushPromises();
    expect(api.patchMemory).toHaveBeenCalledTimes(2);
    expect(api.patchMemory).toHaveBeenLastCalledWith("m1", { content: "B" });
  });

  it("deletes an archived memory only on the second click", async () => {
    const w = mount(MemoryInspector, { props: { memory: memory("A", { status: "archived" }) } });
    const btn = w.get('[data-test="delete-forever"]');
    expect(btn.text()).toBe("Delete permanently");
    await btn.trigger("click");
    expect(api.deleteMemory).not.toHaveBeenCalled();
    expect(btn.text()).toBe("Click again to delete");
    await btn.trigger("click");
    await flushPromises();
    expect(api.deleteMemory).toHaveBeenCalledWith("m1");
    expect(store.toast?.text).toBe("Memory permanently deleted");
  });

  it("writes nothing when the text is typed back to what it was", async () => {
    const w = mount(MemoryInspector, { props: { memory: memory("A") } });
    const field = w.get("textarea");
    await field.setValue("A ");
    await field.trigger("blur");
    await flushPromises();
    expect(api.patchMemory).not.toHaveBeenCalled();
  });
});

describe("the move-to-topic menu", () => {
  afterEach(() => {
    store.state = null;
  });

  it("lists every topic under its group, including groups lower in the list", async () => {
    store.state = {
      groups: [
        { id: "who", name: "Who I am", topics: ["identity"] },
        { id: "world", name: "My world", topics: ["people", "lifestyle"] },
      ],
      topics: [],
      kinds: ["fact"],
      counts: { active: 1, archived: 0, pending: 0, unreviewed: 0, review_due: 0 },
      settings: {}, version: "test", vault: "/v", mcp_url: "", documents: [],
    } as never;
    const w = mount(MemoryInspector, { props: { memory: memory("A", { topic: "identity" }) } });
    await w.get("dl button[aria-haspopup='menu']").trigger("click");
    await flushPromises();
    // the menu is rendered at the document body, outside the panel's own DOM
    const menu = document.body.querySelector(".menu");
    expect(menu?.textContent).toContain("Who I am");
    expect(menu?.textContent).toContain("My world");
    const items = Array.from(menu?.querySelectorAll("button.menu-item") ?? []);
    expect(items.map((b) => b.textContent?.trim())).toEqual(["identity", "people", "lifestyle"]);
    (items.find((b) => b.textContent?.trim() === "lifestyle") as HTMLButtonElement).click();
    await flushPromises();
    expect(api.patchMemory).toHaveBeenCalledWith("m1", { topic: "lifestyle" });
    w.unmount();
  });
});
