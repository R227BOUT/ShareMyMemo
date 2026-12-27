// ShareMyMemo (2026): the palette, pinned. A 1.0.2 review found the separators at 1.17:1 (light) and 1.31:1
// (dark) — rows and sections read as one block — and `--color-faint` at 2.52:1, below the 3:1 a small text
// colour needs. Reading the stylesheet here keeps a later palette tweak from quietly undoing the fix.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(__dirname, "../src/smm.css"), "utf8");

/** Every `--name: value;` in a block that starts at `anchor`, up to its closing brace. */
function block(anchor: string): Record<string, string> {
  const start = css.indexOf(anchor);
  expect(start, `block ${anchor} not found`).toBeGreaterThan(-1);
  const end = css.indexOf("}", start);
  const body = css.slice(start, end);
  const out: Record<string, string> = {};
  for (const m of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

function rgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function lum(c: [number, number, number]): number {
  const v = c.map((x) => {
    const s = x / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}

/** Contrast of a translucent ink over a background, as both the browser and a reader would see it. */
function contrastOver(ink: [number, number, number], alpha: number, bg: [number, number, number]): number {
  const mixed: [number, number, number] = [
    Math.round(ink[0] * alpha + bg[0] * (1 - alpha)),
    Math.round(ink[1] * alpha + bg[1] * (1 - alpha)),
    Math.round(ink[2] * alpha + bg[2] * (1 - alpha)),
  ];
  const a = lum(mixed), b = lum(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function contrast(a: [number, number, number], b: [number, number, number]): number {
  const la = lum(a), lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

describe("the palette stays readable", () => {
  const light = block(":root {");
  const dark = block(':root:not([data-theme="light"]) {');   // system dark
  const forced = block(':root[data-theme="dark"] {');         // the in-app dark button

  it("light: separators and outlines are visible as boundaries", () => {
    const surface = rgb(light["color-surface"]);
    const ink = rgb(light["color-ink"]);
    const sep = parseFloat(light["color-sep"].match(/\/\s*([\d.]+)\)/)![1]);
    const line = parseFloat(light["color-line"].match(/\/\s*([\d.]+)\)/!)![1]);
    expect(contrastOver(ink, sep, surface)).toBeGreaterThanOrEqual(1.35);
    expect(contrastOver(ink, line, surface)).toBeGreaterThanOrEqual(1.6);
  });

  it("light: faint text clears the 3:1 floor", () => {
    expect(contrast(rgb(light["color-faint"]), rgb(light["color-surface"]))).toBeGreaterThanOrEqual(3);
  });

  it("dark: both dark blocks carry the same contrast values", () => {
    for (const [name, b] of [["system", dark], ["forced", forced]] as const) {
      const surface = rgb(b["color-surface"]);
      const sep = parseFloat(b["color-sep"].match(/\/\s*([\d.]+)\)/)![1]);
      const line = parseFloat(b["color-line"].match(/\/\s*([\d.]+)\)/!)![1]);
      expect(contrastOver([92, 225, 255], sep, surface), `${name} sep`).toBeGreaterThanOrEqual(1.5);
      expect(contrastOver([92, 225, 255], line, surface), `${name} line`).toBeGreaterThanOrEqual(2);
      expect(contrast(rgb(b["color-faint"]), surface), `${name} faint`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("the two dark blocks agree on every colour variable", () => {
    for (const key of Object.keys(dark)) {
      if (key === "color-ring") continue; // outlined rings may differ slightly; colours may not
      expect(forced[key], key).toBe(dark[key]);
    }
  });
});