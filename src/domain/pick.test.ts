// src/domain/pick.test.ts
import { describe, expect, test } from "vitest";
import { NO_FILTERS, pick, type PickInput, type PickResult } from "./pick";
import { allergy, dislike, makeInput, makeMenu, seededRng } from "./testFixtures";
import type { MenuItem } from "./types";

const NOW = new Date(2026, 11, 24, 12).getTime();
const DAY = 86_400_000;
const RUNS = 10_000;

function sample(overrides: Partial<PickInput>, runs = RUNS): PickResult[] {
  const rng = seededRng(20261224);
  const input = makeInput(overrides);
  return Array.from({ length: runs }, () => {
    const outcome = pick(input, rng, NOW);
    if (outcome.kind !== "picked") throw new Error(`empty: ${outcome.reason}`);
    return outcome.result;
  });
}
const share = (results: PickResult[], test: (r: PickResult) => boolean) =>
  results.filter(test).length / results.length;

describe("ไม่กินหมู 10,000 ครั้ง", () => {
  const menus: MenuItem[] = [
    makeMenu({ id: "kaprao", proteinOptions: ["pork", "crispy_pork", "chicken"], addOns: [{ name: "กากหมู", contains: ["pork"] }] }),
    makeMenu({ id: "pork-only", proteinOptions: ["pork"] }),
    makeMenu({ id: "crispy-only", proteinOptions: ["crispy_pork"] }),
    makeMenu({ id: "hidden-pork", proteinOptions: ["shrimp"], contains: ["pork"] }),
    makeMenu({ id: "fish", proteinOptions: ["fish"] }),
  ];
  test.each([["แพ้", allergy("pork")], ["ไม่ชอบ", dislike("pork")]])("ระดับ %s", (_level, exclusion) => {
    const exclusions = [exclusion];
    const results = sample({ menus, exclusions });
    expect(new Set(results.map((r) => r.menuId))).toEqual(new Set(["kaprao", "fish"]));
    expect(new Set(results.map((r) => r.protein))).toEqual(new Set(["chicken", "fish"]));
    expect(results.every((r) => r.addOn === null)).toBe(true);
  });
});

describe("น้ำหนักและตัวเลือก", () => {
  test("เมนูโปรดออกประมาณ 2 เท่าของเมนูอื่นแต่ละเมนู", () => {
    const menus = [makeMenu({ id: "fav", favorite: true }), makeMenu({ id: "x" }), makeMenu({ id: "y" })];
    const results = sample({ menus });
    const count = (id: string) => results.filter((r) => r.menuId === id).length;
    for (const other of ["x", "y"]) {
      const ratio = count("fav") / count(other);
      expect(ratio).toBeGreaterThan(1.8);
      expect(ratio).toBeLessThan(2.2);
    }
  });
  test("เมนูที่มีเนื้อหลายแบบไม่ออกบ่อยกว่า", () => {
    const menus = [
      makeMenu({ id: "one", proteinOptions: ["duck"] }),
      makeMenu({ id: "many", proteinOptions: ["pork", "chicken", "beef", "fish", "shrimp", "squid"] }),
    ];
    const many = share(sample({ menus }), (r) => r.menuId === "many");
    expect(many).toBeGreaterThan(0.47);
    expect(many).toBeLessThan(0.53);
  });
  test("ของเพิ่มออก 50% และออกได้ทุกอย่าง", () => {
    const addOns = [{ name: "ไข่ดาว", contains: ["egg" as const] }, { name: "ไข่เจียว", contains: ["egg" as const] }];
    const results = sample({ menus: [makeMenu({ addOns })] });
    const withAddOn = share(results, (r) => r.addOn !== null);
    expect(withAddOn).toBeGreaterThan(0.47);
    expect(withAddOn).toBeLessThan(0.53);
    expect(new Set(results.map((r) => r.addOn?.name))).toEqual(new Set([undefined, "ไข่ดาว", "ไข่เจียว"]));
  });
  test("เนื้อและความเผ็ดออกครบทุกตัวเลือกที่ผ่านตัวกรอง", () => {
    const menus = [makeMenu({ proteinOptions: ["pork", "chicken", "beef"], spiceOptions: [0, 1, 2, 3] })];
    const filters = { ...NO_FILTERS, proteins: ["pork" as const, "beef" as const], spices: [1 as const, 2 as const] };
    const results = sample({ menus, filters }, 200);
    expect(new Set(results.map((r) => r.protein))).toEqual(new Set(["pork", "beef"]));
    expect(new Set(results.map((r) => r.spice))).toEqual(new Set([1, 2]));
  });
  test("ของเพิ่มที่ไม่กินไม่ออก แม้เมนูยังมีของเพิ่มอื่น", () => {
    const addOns = [{ name: "กากหมู", contains: ["pork" as const] }, { name: "ไข่ดาว", contains: ["egg" as const] }];
    const exclusions = [allergy("pork")];
    const results = sample({ menus: [makeMenu({ addOns })], exclusions }, 200);
    expect(new Set(results.map((r) => r.addOn?.name))).toEqual(new Set([undefined, "ไข่ดาว"]));
  });
  test("ผลลัพธ์มีคำเตือนของเมนูที่สุ่มได้", () => {
    const menus = [makeMenu({ mayContain: ["peanut"] })];
    const exclusions = [allergy("peanut", { onMayContain: "ask" })];
    expect(sample({ menus, exclusions }, 1)[0]?.warnings).toEqual([{ kind: "ask", hazard: "peanut" }]);
  });
  test("ช่องที่ยังไม่ระบุได้ null", () => {
    const menus = [makeMenu({ proteinOptions: [], spiceOptions: [] })];
    expect(sample({ menus }, 1)).toEqual([{ menuId: "menu", protein: null, spice: null, addOn: null, warnings: [] }]);
  });
  test.each([0, 1 - Number.EPSILON])("rng คืน %s ยังได้ผลที่ถูกต้อง", (value) => {
    const menus = [makeMenu({ id: "a", proteinOptions: ["pork", "chicken"] }), makeMenu({ id: "b", proteinOptions: ["pork", "chicken"] })];
    const outcome = pick(makeInput({ menus }), () => value, NOW);
    if (outcome.kind !== "picked") throw new Error("ต้องสุ่มได้");
    expect(["a", "b"]).toContain(outcome.result.menuId);
    expect(["pork", "chicken"]).toContain(outcome.result.protein);
  });
  test("seed เดิมได้ผลเดิม", () => {
    const menus = ["a", "b", "c"].map((id) => makeMenu({ id, proteinOptions: ["pork", "chicken"] }));
    expect(sample({ menus }, 50)).toEqual(sample({ menus }, 50));
  });
});

describe("เมื่อไม่มีเมนูเหลือ", () => {
  const menus = ["a", "b", "c"].map((id) => makeMenu({ id }));
  const history = [
    { menuId: "a", eatenAt: NOW - 3 * DAY },
    { menuId: "b", eatenAt: NOW - 2 * DAY },
    { menuId: "c", eatenAt: NOW - DAY },
  ];
  test("พักหมด เลือกเมนูที่ไม่ได้กินนานที่สุด", () => {
    expect(pick(makeInput({ menus, history }), seededRng(1), NOW)).toMatchObject({
      kind: "picked", result: { menuId: "a" }, restRelaxed: true,
    });
  });
  test("พักหมดและบางเมนูออกแล้ว เลือกจากที่ยังไม่ออก", () => {
    expect(pick(makeInput({ menus, history, shownMenuIds: ["a"] }), seededRng(1), NOW)).toMatchObject({
      kind: "picked", result: { menuId: "b" }, restRelaxed: true,
    });
  });
  test("ไม่ได้กินนานเท่ากัน ให้สุ่ม", () => {
    const tied = menus.map((m) => ({ menuId: m.id, eatenAt: NOW - DAY }));
    expect(new Set(sample({ menus, history: tied }, 200).map((r) => r.menuId))).toEqual(new Set(["a", "b", "c"]));
  });
  test("ยังมีเมนูที่ไม่พัก ไม่ผ่อนช่วงพัก", () => {
    expect(pick(makeInput({ menus, history: history.slice(0, 2) }), seededRng(1), NOW)).toMatchObject({
      result: { menuId: "c" }, restRelaxed: false,
    });
  });
  test("ออกครบแล้ว คืนสาเหตุแทนการผ่อนช่วงพัก", () => {
    expect(pick(makeInput({ menus, history, shownMenuIds: ["a", "b", "c"] }), seededRng(1), NOW)).toEqual({
      kind: "empty", reason: "shown",
    });
  });
  test("ไม่ผ่อนรายการไม่กิน แม้เมนูอื่นพักหมด", () => {
    const exclusions = [dislike("peanut")];
    const withPeanut = [...menus, makeMenu({ id: "peanut", contains: ["peanut"] })];
    expect(pick(makeInput({ menus: withPeanut, history, exclusions }), seededRng(1), NOW)).toMatchObject({
      result: { menuId: "a" }, restRelaxed: true,
    });
  });
});
