import { flushPromises, mount } from "@vue/test-utils";
import { enableAutoUnmount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AppCatalog, AppStatus } from "../api";
import { store } from "../store";
import ConnectWizard from "./ConnectWizard.vue";
import QuickNoteDialog from "./QuickNoteDialog.vue";

enableAutoUnmount(afterEach);

const app = (id: string, name: string, extra: Partial<AppStatus> = {}): AppStatus => ({
  id, name, method: "file", docs: "", site: null, note: null, session: false, restart_name: name,
  installed: true, connected: false, via: null, plugin: null, broken: false, revoked: false, in_use: false,
  last_seen: null, has_connector: false, connector: null, ...extra,
});

const { api } = vi.hoisted(() => ({
  api: {
    addMemory: vi.fn(async (body: { content: string; topic?: string }) => ({ id: "m1", topic: body.topic ?? "misc", content: body.content, version: 1 })),
    apps: vi.fn(),
    connectApp: vi.fn(),
    state: vi.fn(async () => null),
    memories: vi.fn(async () => []),
    proposals: vi.fn(async () => []),
    connectors: vi.fn(async () => [])
  },
}));
vi.mock("../api", () => ({ api }));
// ModalDialog teleports to <body>, so these tests query the document directly.
const $ = <T extends Element = HTMLElement>(sel: string) => document.querySelector(sel) as T | null;

describe("QuickNoteDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(store, { state: { topics: [] }, toast: null });
  });

  it("saves the trimmed note and closes", async () => {
    const w = mount(QuickNoteDialog, { attachTo: document.body });
    await flushPromises();
    const box = $<HTMLTextAreaElement>('[data-test="quick-text"]')!;
    box.value = "  Prefers short replies  ";
    box.dispatchEvent(new Event("input"));
    await flushPromises();
    $("form")!.dispatchEvent(new Event("submit"));
    await flushPromises();
    expect(api.addMemory).toHaveBeenCalledWith({ content: "Prefers short replies", topic: undefined });
    expect(w.emitted("close")).toBeTruthy();
  });

  it("does not save an empty note", async () => {
    const w = mount(QuickNoteDialog, { attachTo: document.body });
    await flushPromises();
    $("form")!.dispatchEvent(new Event("submit"));
    await flushPromises();
    expect(api.addMemory).not.toHaveBeenCalled();
    expect(w.emitted("close")).toBeFalsy();
  });
});

describe("ConnectWizard", () => {
  const cursor = app("cursor", "Cursor");
  const zcode = app("zcode", "ZCode", { installed: false });
  let connected: string | null = null;

  beforeEach(() => {
    vi.clearAllMocks();
    store.connectors = [];
    connected = null;
    api.apps.mockImplementation(async (): Promise<AppCatalog> => ({
      system: "win32",
      apps: [zcode, { ...cursor, connected: connected === "cursor" }],
      custom: [],
    }));
    api.connectApp.mockImplementation(async (id: string) => {
      connected = id;
      return {
        result: { status: "done", message: "Connected Cursor.", changed: true, restart: false, path: null, snippet: null, link: null, steps: [] },
        app: { ...(id === "cursor" ? cursor : zcode), connected: true },
      };
    });
  });

  it("detects apps, writes the settings and shows the test checklist", async () => {
    const w = mount(ConnectWizard, { attachTo: document.body });
    await flushPromises();
    const rows = [...document.querySelectorAll('[data-test^="wiz-app-"]')];
    expect(rows.map((r) => r.getAttribute("data-test"))).toEqual(["wiz-app-cursor", "wiz-app-zcode"]);
    $<HTMLButtonElement>('[data-test="wiz-app-cursor"]')!.click();
    await flushPromises();
    $<HTMLButtonElement>('[data-test="wiz-next"]')!.click();
    await flushPromises();
    expect(api.connectApp).toHaveBeenCalledWith("cursor");
    expect($('[data-test="wiz-check-write"]')!.textContent).toContain("✓");
    expect($('[data-test="wiz-check-seen"]')!.textContent).toContain("✓");
    expect(w.emitted("connected")?.[0]).toEqual(["cursor"]);
  });

  it("keeps the error message visible when connecting fails", async () => {
    api.connectApp.mockRejectedValueOnce(new Error("settings file is read-only"));
    mount(ConnectWizard, { attachTo: document.body });
    await flushPromises();
    $<HTMLButtonElement>('[data-test="wiz-app-cursor"]')!.click();
    await flushPromises();
    $<HTMLButtonElement>('[data-test="wiz-next"]')!.click();
    await flushPromises();
    expect(document.body.textContent).toContain("settings file is read-only");
    expect($('[data-test="wiz-check-write"]')).toBeNull();
  });
});
