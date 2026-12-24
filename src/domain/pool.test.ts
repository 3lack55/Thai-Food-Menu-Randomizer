// src/domain/pool.test.ts
import { describe, expect, test } from "vitest";
import { buildPool, NO_FILTERS, type Filters, type PickInput } from "./pick";
import { makeInput, makeMenu } from "./testFixtures";
import type { Candidate, Exclusion } from "./types";

const NOW = new Date(2026, 11, 24, 12).getTime();
const ids = (list: Candidate[]) => list.map((c) => c.menu.id);
const pool = (overrides: Partial<PickInput>) => buildPool(makeInput(overrides), NOW);
const only = (filters: Partial<Filters>): Filters => ({ ...NO_FILTERS, ...filters });
const noPork: Exclusion = {
  target: { kind: "builtin", ingredient: "pork" }, level: "dislike", allowedSeasonings: [],
};
const [a, b, c] = ["a", "b", "c"].map((id) => makeMenu({ id })) as [
  ReturnType<typeof makeMenu>, ReturnType<typeof makeMenu>, ReturnType<typeof makeMenu>,
];

describe("ขอบเขต", () => {
  test("ทั้งหมด ตัดเมนูที่ซ่อน", () => {
    expect(ids(pool({ menus: [a, makeMenu({ id: "h", hidden: true })] }).available)).toEqual(["a"]);
  });
  test("ตาม id ข้าม id ที่ลบแล้ว และไม่นับซ้ำ", () => {
    const scope = { kind: "ids" as const, menuIds: ["b", "deleted", "b"] };
    expect(ids(pool({ menus: [a, b, c], scope }).available)).toEqual(["b"]);
  });
});

describe("ตัวกรอง", () => {
  const menus = [
    makeMenu({ id: "rice", category: "rice", proteinOptions: ["pork", "chicken"], spiceOptions: [0, 2], price: 1, sources: ["buy"] }),
    makeMenu({ id: "curry", category: "curry", proteinOptions: ["beef"], spiceOptions: [3], price: 3, sources: ["cook"] }),
    makeMenu({ id: "blank", category: "rice", proteinOptions: [], spiceOptions: [], price: null, sources: [] }),
  ];
  test.each<[string, Partial<Filters>, string[]]>([
    ["ไม่เลือกเลย", {}, ["rice", "curry", "blank"]],
    ["ประเภท", { categories: ["rice"] }, ["rice", "blank"]],
    ["ในกลุ่มเดียวกันเป็นหรือ", { proteins: ["chicken", "beef"] }, ["rice", "curry"]],
    ["ข้ามกลุ่มเป็นและ", { proteins: ["chicken", "beef"], prices: [3] }, ["curry"]],
    ["ความเผ็ด", { spices: [2] }, ["rice"]],
    ["งบ ไม่รวมเมนูที่ยังไม่ระบุราคา", { prices: [1] }, ["rice"]],
    ["แหล่งที่มา", { sources: ["cook"] }, ["curry"]],
  ])("%s", (_name, filters, expected) => {
    expect(ids(pool({ menus, filters: only(filters) }).matched)).toEqual(expected);
  });
  test("เหลือเฉพาะตัวเลือกที่ตรงตัวกรอง", () => {
    const [first] = pool({ menus, filters: only({ proteins: ["chicken"], spices: [2] }) }).matched;
    expect(first).toMatchObject({ proteins: ["chicken"], spices: [2] });
  });
  test("ตัดหมูแล้วกรองหมูหรือไก่ เหลือแค่ไก่", () => {
    const [first] = pool({ menus, exclusions: [noPork], filters: only({ proteins: ["pork", "chicken"] }) }).matched;
    expect(first?.proteins).toEqual(["chicken"]);
  });
  test("ตัวกรองเนื้อไม่ดู contains", () => {
    const menu = makeMenu({ proteinOptions: ["shrimp"], contains: ["pork"] });
    expect(pool({ menus: [menu], filters: only({ proteins: ["pork"] }) }).matched).toEqual([]);
  });
});

describe("จำนวนและสาเหตุที่หมด", () => {
  const restB = [{ menuId: "b", eatenAt: NOW }];
  test("แยกเมนูที่ออกแล้วกับเมนูที่พัก", () => {
    const result = pool({ menus: [a, b, c], shownMenuIds: ["a"], history: restB });
    expect([ids(result.matched), ids(result.fresh), ids(result.available)]).toEqual([["a", "b", "c"], ["b", "c"], ["c"]]);
    expect(result).toMatchObject({ restingCount: 1, emptyReason: null });
  });
  test("จำนวนที่พักอยู่รวมเมนูที่ออกแล้วในรอบ", () => {
    expect(pool({ menus: [a, b, c], shownMenuIds: ["b"], history: restB }).restingCount).toBe(1);
  });
  test("นับเมนูที่ถูกตัดเพราะยังไม่ระบุส่วนผสม", () => {
    const menus = [a, makeMenu({ id: "u", ingredientsKnown: false })];
    const exclusions: Exclusion[] = [{ ...noPork, level: "allergy" }];
    expect(pool({ menus, exclusions })).toMatchObject({ unverifiedCut: 1, emptyReason: null });
  });
  test.each<[string, Partial<PickInput>]>([
    ["scope", { menus: [] }],
    ["exclusions", { menus: [makeMenu({ contains: ["pork"] })], exclusions: [noPork], filters: only({ prices: [3] }) }],
    ["filters", { menus: [a], filters: only({ prices: [3] }) }],
    ["shown", { menus: [a], shownMenuIds: ["a"], history: [{ menuId: "a", eatenAt: NOW }] }],
  ])("หมดที่ขั้น %s", (reason, overrides) => {
    expect(pool(overrides).emptyReason).toBe(reason);
  });
  test("หมดเพราะช่วงพัก ไม่นับเป็น emptyReason", () => {
    const result = pool({ menus: [a, b], shownMenuIds: ["a"], history: restB });
    expect(result.available).toEqual([]);
    expect(result).toMatchObject({ emptyReason: null });
  });
});
