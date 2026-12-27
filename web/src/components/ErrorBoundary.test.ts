// ShareMyMemo (2026): a page that throws while rendering used to leave an empty white window. The boundary
// keeps the shell and says what happened; this pins that it actually catches, shows the message, and offers
// the ways out.
import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { defineComponent } from "vue";
import ErrorBoundary from "./ErrorBoundary.vue";

// Throws while rendering (not in setup): that is what a broken template does, and what the boundary catches.
const Boom = defineComponent({
  render() {
    throw new Error("kaboom from a page");
  },
});

describe("the page-level error boundary", () => {
  it("shows the fallback with the message instead of a blank window", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    let w;
    try {
      w = mount(ErrorBoundary, { slots: { default: Boom } });
    } catch (e) {
      // Vue may rethrow to the caller as well; the boundary must still have set its error.
      expect(String(e)).toContain("kaboom");
    }
    await flushPromises(); // the fallback renders once Vue has handled the error
    const box = w?.find('[data-test="error-boundary"]');
    expect(box?.exists()).toBe(true);
    expect(box?.text()).toContain("kaboom from a page");
    expect(box?.findAll("button")).toHaveLength(3); // reload / start page / copy
    quiet.mockRestore();
  });
});