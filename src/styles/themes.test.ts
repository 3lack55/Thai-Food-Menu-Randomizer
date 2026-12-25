// src/styles/themes.test.ts
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { THEMES } from "../domain/types";

const css = readFileSync(new URL("./themes.css", import.meta.url), "utf8");
const LIGHT = { pandan: ":root", taro: '[data-theme="taro"]', pink: '[data-theme="pink"]', tea: '[data-theme="tea"]' };
const DARK = {
  pandan: '[data-mode="dark"]', taro: '[data-mode="dark"][data-theme="taro"]',
  pink: '[data-mode="dark"][data-theme="pink"]', tea: '[data-mode="dark"][data-theme="tea"]',
};

function colors(selector: string): Record<string, string> {
  const body = css.split("\n").find((line) => line.startsWith(`${selector} { --bg`)) ?? "";
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map(([, name, hex]) => [name!, hex!]));
}
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (high + 0.05) / (low + 0.05);
}

const PAIRS = [["ink", "bg"], ["ink", "tint"], ["sub", "bg"], ["main", "bg"], ["on-main", "main"], ["warn-ink", "warn"]] as const;

test("สว่างหรือมืดตามที่เลือกในแอป ไม่ตามเครื่อง", () => {
  expect(css).not.toContain("prefers-color-scheme");
});

describe.each([["สว่าง", LIGHT], ["มืด", DARK]])("ธีม%s", (_, selectors) => {
  test.each([...THEMES])("%s อ่านออกทุกคู่สี", (theme) => {
    const palette = colors(selectors[theme]);
    for (const [text, background] of PAIRS) {
      expect(contrast(palette[text]!, palette[background]!), `${text} บน ${background}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
