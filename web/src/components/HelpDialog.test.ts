import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import HelpDialog from "./HelpDialog.vue";

const { shell, ui } = vi.hoisted(() => ({
  ui: { feedbackOpen: false },
  shell: {
    settings: vi.fn(async () => null),
    checkForUpdates: vi.fn(async () => undefined),
    reveal: vi.fn(async () => undefined),
  },
}));
vi.mock("../desktop", () => ({ native: true, shell, ui }));
vi.mock("./ModalDialog.vue", () => ({ default: { template: "<div><slot /></div>" } }));

describe("Help & about dialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    ui.feedbackOpen = false;
  });

  it("opens the welcome guide and closes the dialog", async () => {
    history.replaceState(null, "", "#/memories");
    const w = mount(HelpDialog);
    await flushPromises();
    await w.get('[data-test="open-guide"]').trigger("click");
    expect(location.hash).toBe("#/welcome");
    expect(w.emitted("close")).toEqual([[]]);
  });

  it("checks for updates and opens the feedback dialog from here", async () => {
    const w = mount(HelpDialog);
    await flushPromises();
    expect(w.find('[data-test="releases-link"]').attributes("href")).toContain("github.com/R227BOUT/ShareMyMemo/releases");
    expect(w.find('[data-test="feedback"]').exists()).toBe(true);
    await w.get('[data-test="feedback"]').trigger("click");
    expect(ui.feedbackOpen).toBe(true);
  });
});
