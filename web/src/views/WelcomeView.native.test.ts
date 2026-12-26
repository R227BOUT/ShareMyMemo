import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { State } from "../api";
import { store } from "../store";
import WelcomeView from "./WelcomeView.vue";

const { shell, api } = vi.hoisted(() => ({
  shell: {
    reveal: vi.fn(async () => undefined),
    chooseVault: vi.fn(async () => undefined),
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

describe("the first-run guide in the app", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(store, { state: state(), memories: [], connectors: [], toast: null });
    history.replaceState(null, "", "#/welcome");
  });

  it("lets you change the memory folder right in the welcome step, next to opening it", async () => {
    const w = mount(WelcomeView, { props: { initialStep: null }, global: { stubs: { ConnectApps: true, ImportPaste: true } } });
    await flushPromises();
    const step = w.get('[data-step="welcome"]');
    const change = step.get('[data-test="change-vault"]');
    expect(change.text()).toContain("Change memory folder");
    expect(step.text()).toContain("copy your current memories into it"); // says what happens to existing memories
    await change.trigger("click");
    await flushPromises();
    expect(shell.chooseVault).toHaveBeenCalledTimes(1);

    const open = step.findAll("button").find((b) => b.text().includes("Show in"))!;
    await open.trigger("click");
    await flushPromises();
    expect(shell.reveal).toHaveBeenCalledWith("D:\\MyMemo");
  });

  it("offers the same change-folder button on the done step", async () => {
    const w = mount(WelcomeView, { props: { initialStep: "done" }, global: { stubs: { ConnectApps: true, ImportPaste: true } } });
    await flushPromises();
    await w.get('[data-step="done"]').get('[data-test="change-vault"]').trigger("click");
    await flushPromises();
    expect(shell.chooseVault).toHaveBeenCalledTimes(1);
  });
});
