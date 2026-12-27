import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { State } from "../api";
// C: pin the panel language — every assertion below quotes English copy, and the language is read from
//    localStorage/navigator at import time.
import { setLangMode } from "../i18n";
import { store } from "../store";
import WelcomeView from "./WelcomeView.vue";

const { shell, api } = vi.hoisted(() => ({
  // C: `Promise<unknown>` (not `Promise<undefined>`) so a test can hold the command open — a pending native
  //    dialog — and assert what a second click does while it is open.
  shell: {
    reveal: vi.fn(async (): Promise<unknown> => undefined),
    chooseVault: vi.fn(async (): Promise<unknown> => undefined),
  },
  api: {
    patchSettings: vi.fn(async (body: object) => ({ require_approval: false, onboarded: true, ...body })),
    state: vi.fn(async () => null),
    memories: vi.fn(async () => []),
    proposals: vi.fn(async () => []),
    connectors: vi.fn(async () => []),
    apps: vi.fn(async () => ({ system: "win32", apps: [], custom: [] })),
    importPreview: vi.fn(async () => []),
    importCommit: vi.fn(async () => ({ memory_ids: [] })),
  },
}));
// Keep the real module (other components import `desktop`), only replace the shell the app talks to.
vi.mock("../desktop", async (importOriginal) => ({ ...(await importOriginal<typeof import("../desktop")>()), native: true, shell }));
vi.mock("../api", () => ({ api, ApiError: Error }));

function state(): State {
  return {
    version: "1.0.0", vault: "D:\\MyMemo", kinds: ["fact", "preference", "ongoing", "instruction", "event"],
    topics: [], groups: [], counts: { active: 0, archived: 0, pending: 0, unreviewed: 0, review_due: 0 },
    settings: { require_approval: false, onboarded: true }, mcp_url: "http://127.0.0.1:8787/mcp",
  };
}

/** C: one mount helper, so every test uses the same stubs. */
const mountGuide = (initialStep: string | null = null) =>
  mount(WelcomeView, { props: { initialStep }, global: { stubs: { ConnectApps: true, ImportPaste: true } } });

describe("the first-run guide in the app", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setLangMode("en"); // C: see the note on the import
    Object.assign(store, { state: state(), memories: [], connectors: [], toast: null });
    history.replaceState(null, "", "#/welcome");
  });

  it("lets you change the memory folder right in the welcome step, next to opening it", async () => {
    const w = mountGuide();
    await flushPromises();
    const step = w.get('[data-step="welcome"]');
    const change = step.get('[data-test="change-vault"]');
    expect(change.text()).toContain("Change memory folder");
    // C: the hint now says what actually happens: the copy question only comes up when there is something to copy.
    expect(step.text()).toContain("whether to copy them over");
    await change.trigger("click");
    await flushPromises();
    expect(shell.chooseVault).toHaveBeenCalledTimes(1);

    const open = step.findAll("button").find((b) => b.text().includes("Show in"))!;
    await open.trigger("click");
    await flushPromises();
    expect(shell.reveal).toHaveBeenCalledWith("D:\\MyMemo");
  });

  it("offers the same change-folder button on the done step", async () => {
    const w = mountGuide("done");
    await flushPromises();
    await w.get('[data-step="done"]').get('[data-test="change-vault"]').trigger("click");
    await flushPromises();
    expect(shell.chooseVault).toHaveBeenCalledTimes(1);
  });

  // C: `choose_vault` is `async fn` on the Rust side, so a second call opens a second native dialog. A second
  //    click while the first is still open must do nothing, and the button must say it is waiting.
  it("asks for a folder only once while the first dialog is still open", async () => {
    let release: (() => void) | undefined;
    shell.chooseVault.mockImplementationOnce(() => new Promise<void>((r) => (release = () => r())));
    const w = mountGuide();
    await flushPromises();
    const change = w.get('[data-step="welcome"] [data-test="change-vault"]');
    await change.trigger("click");
    await change.trigger("click");
    await change.trigger("click");
    expect(shell.chooseVault).toHaveBeenCalledTimes(1);
    expect(change.attributes("disabled")).toBeDefined();
    expect(change.attributes("aria-busy")).toBe("true");
    expect(change.text()).toContain("Changing folder");
    release?.();
    await flushPromises();
    expect(change.attributes("disabled")).toBeUndefined();
    expect(change.text()).toContain("Change memory folder");
  });

  // C: cancelling resolves Ok(()) in main.rs (`choose_vault` returns early), so the panel must stay quiet
  //    instead of toasting an error at someone who pressed Cancel.
  it("says nothing when the folder dialog is cancelled", async () => {
    const w = mountGuide();
    await flushPromises();
    await w.get('[data-step="welcome"] [data-test="change-vault"]').trigger("click");
    await flushPromises();
    expect(shell.chooseVault).toHaveBeenCalledTimes(1);
    expect(store.toast).toBeNull();
  });

  // C: a Rust `Err(String)` rejects with a plain string (not an Error) — that is what the panel has to show.
  it("shows the app's own message when the command fails, and the button comes back", async () => {
    shell.chooseVault.mockRejectedValueOnce("Couldn't copy your memories to the new folder: access denied");
    const w = mountGuide();
    await flushPromises();
    const change = w.get('[data-step="welcome"] [data-test="change-vault"]');
    await change.trigger("click");
    await flushPromises();
    expect(store.toast?.kind).toBe("error");
    expect(store.toast?.text).toContain("Couldn't copy your memories");
    expect(change.attributes("disabled")).toBeUndefined();
  });

  // C: kept last on purpose — it resets the module registry to mount the guide with `native: false` (a browser
  //    preview), the branch the two `v-if="native"` wrappers guard.
  it("keeps the folder buttons out of a browser preview", async () => {
    vi.resetModules();
    vi.doMock("../desktop", async (importOriginal) => ({ ...(await importOriginal<typeof import("../desktop")>()), native: false, shell }));
    const Fresh = (await import("./WelcomeView.vue")).default;
    const w = mount(Fresh, { props: { initialStep: null }, global: { stubs: { ConnectApps: true, ImportPaste: true } } });
    await flushPromises();
    expect(w.findAll('[data-test="change-vault"]').length).toBe(0);
    expect(w.findAll("button").some((b) => b.text().includes("Show in"))).toBe(false);
  });
});
