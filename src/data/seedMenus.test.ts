// src/data/seedMenus.test.ts
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { applyExclusions } from "../domain/exclusions";
import type { Ingredient } from "../domain/types";
import { seedMenuSchema } from "./schemas";
import { mergeSeed } from "./seed";
import { SEED_MENUS } from "./seedMenus";
import { renderTagDocument } from "./tagDocument";

const always = (ingredient: Ingredient) =>
  SEED_MENUS.filter((seed) => {
    const exclusion = { target: { kind: "builtin" as const, ingredient }, level: "dislike" as const, allowedSeasonings: [] };
    return applyExclusions(mergeSeed(undefined, seed), [exclusion]).status === "blocked";
  }).map((menu) => menu.name);

describe("เมนูตั้งต้น", () => {
  test("ครบ 82 เมนูตามจำนวนแต่ละประเภท", () => {
    const counts = Object.fromEntries(
      ["rice", "noodle", "curry", "stirfry", "salad", "dip"].map((category) => [
        category, SEED_MENUS.filter((menu) => menu.category === category).length,
      ]),
    );
    expect(counts).toEqual({ rice: 18, noodle: 16, curry: 14, stirfry: 14, salad: 14, dip: 6 });
    expect(SEED_MENUS).toHaveLength(82);
  });
  test("ผ่าน schema ทุกเมนู", () => {
    expect(SEED_MENUS.filter((menu) => !seedMenuSchema.safeParse(menu).success)).toEqual([]);
  });
  test("ไม่มี id หรือชื่อซ้ำ", () => {
    expect(new Set(SEED_MENUS.map((menu) => menu.id)).size).toBe(82);
    expect(new Set(SEED_MENUS.map((menu) => menu.name)).size).toBe(82);
  });
  test("ตรงกับตารางแท็กที่เจ้าของตรวจ", () => {
    const approved = readFileSync(new URL("../../docs/seed-menu-tags.md", import.meta.url), "utf8");
    expect(renderTagDocument(SEED_MENUS)).toBe(approved.replaceAll("\r\n", "\n"));
  });
  test.each<[RegExp, Ingredient]>([
    [/หมู/, "pork"], [/ไก่/, "chicken"], [/เป็ด/, "duck"], [/ไข่/, "egg"], [/กุ้ง/, "shrimp"], [/ปู/, "crab"],
    [/^ปลา|มันปลา|ไตปลา/, "fish"], [/ปลาร้า/, "fermented_fish"], [/กะปิ/, "shrimp_paste"], [/น้ำมันหอย/, "oyster_sauce"],
    [/เต้าหู้|เต้าเจี้ยว/, "soy"], [/เม็ดมะม่วง/, "tree_nut"], [/บะหมี่|มาม่า/, "wheat"],
  ])("ชื่อที่มี %s ต้องมีแท็ก %s เสมอ", (pattern, ingredient) => {
    const named = SEED_MENUS.map((menu) => menu.name).filter((name) => pattern.test(name));
    expect(named.length).toBeGreaterThan(0);
    expect(always(ingredient)).toEqual(expect.arrayContaining(named));
  });
});
