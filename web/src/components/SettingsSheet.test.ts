import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import SettingsSheet from "./SettingsSheet.vue";

vi.mock("../desktop", () => ({
  native: false,
  shell: { settings: vi.fn(async () => null), setAppearance: vi.fn(async () => undefined) },
}));

describe("Settings", () => {
  it("keeps help entries out of Settings (they live in the Help dialog)", async () => {
    const w = mount(SettingsSheet, {
      global: { stubs: { ApprovalSwitch: true, AssistantSettings: true, CloudSettings: true, ModalDialog: { template: "<div><slot /></div>" } } },
    });
    await flushPromises();
    expect(w.text()).not.toContain("Open the welcome guide");
    expect(w.text()).not.toContain("ShareMyMemo on GitHub");
  });
});
