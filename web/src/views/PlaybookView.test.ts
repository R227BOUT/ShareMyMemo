// Modified by ShareMyMemo (2026): new tests for the playbook page.
import { mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { langMode, setLangMode } from "../i18n";
import { PLAYBOOK } from "../locales/playbook";
import { store } from "../store";
import PlaybookView from "./PlaybookView.vue";

describe("Playbook page", () => {
  let w: VueWrapper | null = null;
  const writeText = vi.fn(async () => undefined);

  beforeEach(() => {
    vi.clearAllMocks();
    store.toast = null;
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    setLangMode("en");
  });
  afterEach(() => {
    w?.unmount();
    setLangMode(langMode.value);
  });

  it("shows every scenario group with prompts, and copies a prompt", async () => {
    w = mount(PlaybookView);
    const total = PLAYBOOK.en.groups.reduce((n, g) => n + g.items.length, 0);
    expect(w.findAll('[data-test="scenario"]').length).toBe(total);
    expect(w.findAll('[data-test="scenario"]').length).toBeGreaterThan(10);
    expect(w.text()).toContain("Leaving: hand the project over");

    const leave = w.get('[data-id="leave"]');
    expect(leave.get('[data-test="prompt"]').text()).toContain("【project】");
    await leave.get('[data-test="copy-prompt"]').trigger("click");
    expect(writeText).toHaveBeenCalledWith(PLAYBOOK.en.groups[0].items.find((i) => i.id === "leave")!.prompt);
    expect(store.toast?.text).toBe("Copied");
  });

  it("follows the interface language: Chinese titles, prompts and labels", async () => {
    setLangMode("zh-CN");
    w = mount(PlaybookView);
    expect(w.text()).toContain("离场交班：干到一半，准备换个新 AI 接着做");
    expect(w.text()).toContain("什么时候用");
    expect(w.text()).toContain("复制这段提示词");
    expect(w.get('[data-id="leave"] [data-test="prompt"]').text()).toContain("【项目名】");
    expect(w.get('[data-test="rules-text"]').text()).toContain("ShareMyMemo（SMM）");
    // Chinese copy for the prompt, not the English one
    expect(w.get('[data-id="leave"] [data-test="prompt"]').text()).not.toContain("handoff card");
  });

  it("filters by group and by keyword", async () => {
    w = mount(PlaybookView);
    const total = w.findAll('[data-test="scenario"]').length;

    await w.get('[data-test="group-rescue"]').trigger("click");
    const rescue = PLAYBOOK.en.groups.find((g) => g.id === "rescue")!;
    expect(w.findAll('[data-test="scenario"]').length).toBe(rescue.items.length);
    expect(w.findAll('[data-test="scenario"]').length).toBeLessThan(total);

    await w.get('[data-test="group-all"]').trigger("click");
    await w.get('input[type="search"]').setValue("password");
    const ids = w.findAll('[data-test="scenario"]').map((s) => s.attributes("data-id"));
    expect(ids).toContain("password");
    expect(ids.length).toBeLessThan(total);

    await w.get('input[type="search"]').setValue("zzzz-no-such-scenario");
    expect(w.findAll('[data-test="scenario"]').length).toBe(0);
    expect(w.text()).toContain("No matching scenario");
  });

  it("copies the custom-instructions rules and the short commands", async () => {
    w = mount(PlaybookView);
    await w.get('[data-test="copy-rules"]').trigger("click");
    expect(writeText).toHaveBeenLastCalledWith(PLAYBOOK.en.rules.text);
    const shortcut = PLAYBOOK.en.shortcuts.items[0];
    await w.get('[data-test="copy-shortcut"]').trigger("click");
    expect(writeText).toHaveBeenLastCalledWith(shortcut.text);
  });
});
