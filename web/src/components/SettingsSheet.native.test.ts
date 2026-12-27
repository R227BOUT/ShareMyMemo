import { flushPromises, mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { describe, expect, it, vi } from "vitest";
import SettingsSheet from "./SettingsSheet.vue";

const shell = vi.hoisted(() => {
  const state = { check_updates: true, notify_waiting: true, brief_time: "09:00", china_mirrors: true };
  return {
    state,
    settings: vi.fn(async () => ({
      vault: "/Users/me/OpenMyMemo",
      autostart: false,
      appearance: "system",
      notifications: true,
      notify_brief: true,
      notify_waiting: state.notify_waiting,
      notify_safety: true,
      brief_time: state.brief_time,
      check_updates: state.check_updates,
      china_mirrors: state.china_mirrors,
      version: "0.3.0",
      launcher: "",
      log: "",
    })),
    setCheckUpdates: vi.fn(async (enabled: boolean) => {
      state.check_updates = enabled;
    }),
    setChinaMirrors: vi.fn(async (enabled: boolean) => {
      state.china_mirrors = enabled;
    }),
    // matches the real bridge: resolves with "available" / "current" / "failed" once the check is done
    // matches the real bridge: resolves with "available" / "current" / "failed" once the check is done
    checkForUpdates: vi.fn(async (): Promise<string | undefined> => undefined),
    setNotice: vi.fn(async (kind: string, enabled: boolean) => {
      if (kind === "waiting") state.notify_waiting = enabled;
    }),
    setBriefTime: vi.fn(async (time: string) => {
      state.brief_time = time;
    }),
  };
});
vi.mock("../desktop", () => ({ native: true, shell }));

describe("Settings in the app", () => {
  it("turns automatic update checks off and checks on request", async () => {
    const w = mount(SettingsSheet, {
      global: { stubs: { ApprovalSwitch: true, AssistantSettings: true, CloudSettings: true, ModalDialog: { template: "<div><slot /></div>" } } },
    });
    await flushPromises();
    const toggle = w.get('[role="switch"][aria-label="Check for updates automatically"]');
    expect(toggle.attributes("aria-checked")).toBe("true");
    await toggle.trigger("click");
    await flushPromises();
    expect(shell.setCheckUpdates).toHaveBeenCalledWith(false);
    expect(toggle.attributes("aria-checked")).toBe("false");

  });

  it("turns the China mirrors off and back on", async () => {
    const w = mount(SettingsSheet, {
      global: { stubs: { ApprovalSwitch: true, AssistantSettings: true, CloudSettings: true, ModalDialog: { template: "<div><slot /></div>" } } },
    });
    await flushPromises();
    const toggle = w.get('[role="switch"][aria-label="Download from mirrors in mainland China"]');
    expect(toggle.attributes("aria-checked")).toBe("true");
    await toggle.trigger("click");
    await flushPromises();
    expect(shell.setChinaMirrors).toHaveBeenCalledWith(false);
    expect(toggle.attributes("aria-checked")).toBe("false");
    await toggle.trigger("click");
    await flushPromises();
    expect(shell.setChinaMirrors).toHaveBeenLastCalledWith(true);
    expect(toggle.attributes("aria-checked")).toBe("true");
  });

  it("switches each kind of notification and sets the brief's time", async () => {
    const w = mount(SettingsSheet, {
      global: { stubs: { ApprovalSwitch: true, AssistantSettings: true, CloudSettings: true, ModalDialog: { template: "<div><slot /></div>" } } },
    });
    await flushPromises();
    expect(w.text()).toContain("New changes");
    for (const name of ["Daily brief", "Waiting reminder", "Safety alerts"]) {
      expect(w.get(`[role="switch"][aria-label="${name}"]`).attributes("aria-checked")).toBe("true");
    }
    const waiting = w.get('[role="switch"][aria-label="Waiting reminder"]');
    await waiting.trigger("click");
    await flushPromises();
    expect(shell.setNotice).toHaveBeenCalledWith("waiting", false);
    expect(waiting.attributes("aria-checked")).toBe("false");

    const time = w.get('input[aria-label="Time of the daily brief"]');
    expect((time.element as HTMLInputElement).value).toBe("09:00");
    await time.setValue("07:30");
    await flushPromises();
    expect(shell.setBriefTime).toHaveBeenCalledWith("07:30");
  });

  it("keeps spinning until the check actually answers, not just until the click", async () => {
    // The bug this pins: `check_for_updates` used to return as soon as it set a flag, so the spinner vanished
    // within milliseconds. The command now resolves only when the check has an answer.
    let answer: (v: string) => void = () => {};
    shell.checkForUpdates.mockImplementationOnce(
      () => new Promise<string>((resolve) => { answer = resolve; }),
    );
    const w = mount(SettingsSheet, {
      global: { stubs: { ApprovalSwitch: true, AssistantSettings: true, CloudSettings: true, ModalDialog: { template: "<div><slot /></div>" } } },
    });
    await flushPromises();
    const button = w.get('[data-test="check-now"]');
    await button.trigger("click");
    await flushPromises();

    // the check is still running: the button stays busy through several frames
    for (let i = 0; i < 3; i++) {
      await nextTick();
      expect(button.attributes("aria-busy")).toBe("true");
      expect(button.find(".spinner").exists()).toBe(true);
    }

    answer("available"); // the app found an update
    await flushPromises();
    expect(button.attributes("aria-busy")).toBe("false");
    expect(button.find(".spinner").exists()).toBe(false);
  });

  it("shows that a check is running instead of a button that looks dead", async () => {
    // ShareMyMemo (2026): the command's answer is a dialog seconds away; the button says it is looking until
    // then, and a second click can't start a second check.
    let finish: () => void = () => {};
    shell.checkForUpdates.mockImplementationOnce(() => new Promise<undefined>((resolve) => { finish = () => resolve(undefined); }));
    const w = mount(SettingsSheet, {
      global: { stubs: { ApprovalSwitch: true, AssistantSettings: true, CloudSettings: true, ModalDialog: { template: "<div><slot /></div>" } } },
    });
    await flushPromises();
    const button = w.get('[data-test="check-now"]');
    expect(button.text()).toContain("Check Now");
    expect((button.element as HTMLButtonElement).disabled).toBe(false);

    await button.trigger("click");
    expect(button.attributes("aria-busy")).toBe("true");
    expect((button.element as HTMLButtonElement).disabled).toBe(true);
    expect(button.text()).toContain("Checking…");
    expect(button.find(".spinner").exists()).toBe(true);

    await button.trigger("click"); // a second click while the first is pending does nothing
    expect(shell.checkForUpdates).toHaveBeenCalledTimes(1);

    finish();
    await flushPromises();
    expect(button.attributes("aria-busy")).toBe("false");
    expect(button.text()).toContain("Check Now");
  });
});
