// src/data/seed.test.ts
import { describe, expect, test } from "vitest";
import { makeMenu, reason } from "../domain/testFixtures";
import type { Hazard, MenuItem } from "../domain/types";
import { menuItemSchema, seedMenuSchema } from "./schemas";
import { mergeSeed, type SeedMenu } from "./seed";

const seed: SeedMenu = {
  id: "seed-test", name: "ชื่อใหม่", category: "curry", proteinOptions: ["chicken"], spiceOptions: [1, 2],
  addOns: [], contains: ["shrimp_paste"], mayContain: ["peanut"], price: 2, sources: ["cook"],
};

describe("mergeSeed", () => {
  test("เมนูใหม่ได้ค่าเริ่มต้นครบ", () => {
    expect(mergeSeed(undefined, seed)).toEqual({
      ...seed, customContains: [], confirmedSafe: [], ingredientsKnown: true, origin: "seed", editedFields: [], favorite: false, hidden: false,
    });
  });
  test("อัปเดตเฉพาะช่องที่ผู้ใช้ไม่ได้แก้", () => {
    const existing = makeMenu({ id: "seed-test", name: "ชื่อของฉัน", price: 1, contains: [], editedFields: ["name", "price"] });
    expect(mergeSeed(existing, seed)).toMatchObject({
      name: "ชื่อของฉัน", price: 1, contains: ["shrimp_paste"], mayContain: ["peanut"], proteinOptions: ["chicken"], editedFields: ["name", "price"],
    });
  });
  test("ไม่แตะเมนูโปรด การซ่อน และแท็กที่ผู้ใช้เพิ่มเอง", () => {
    const own = { favorite: true, hidden: true, customContains: ["c1"], confirmedSafe: [reason("peanut")] };
    expect(mergeSeed(makeMenu({ id: "seed-test", ...own }), seed)).toMatchObject(own);
  });
  test("ข้อมูลที่บันทึกก่อนมีช่องใหม่ ได้ค่าเริ่มต้นครบ", () => {
    const old: Partial<MenuItem> = makeMenu({ id: "seed-test", favorite: true });
    delete old.mayContain;
    delete old.confirmedSafe;
    expect(mergeSeed(old as MenuItem, seed)).toMatchObject({ mayContain: ["peanut"], confirmedSafe: [], favorite: true });
  });
});

describe("schemas", () => {
  const valid = (overrides: object) => menuItemSchema.safeParse({ ...makeMenu(), ...overrides }).success;
  const validSeed = (overrides: object) => seedMenuSchema.safeParse({ ...seed, ...overrides }).success;

  test("เมนูผู้ใช้ปล่อยช่องที่ยังไม่ระบุได้ แต่เมนูตั้งต้นไม่ได้", () => {
    const blanks = [{ proteinOptions: [] }, { spiceOptions: [] }, { price: null }, { sources: [] }];
    expect(blanks.map(valid)).toEqual([true, true, true, true]);
    expect(blanks.map(validSeed)).toEqual([false, false, false, false]);
    expect(validSeed({})).toBe(true);
  });
  test.each([
    { name: "" }, { name: " เว้นวรรค" }, { category: "dessert" }, { proteinOptions: ["pork", "pork"] },
    { spiceOptions: [4] }, { contains: ["shellfish"] }, { mayContain: ["shellfish"] }, { price: 0 }, { extra: true },
    { addOns: [{ name: "ไข่ดาว", contains: ["eggs"] }] },
  ])("ไม่รับ %o", (overrides) => {
    expect(valid(overrides)).toBe(false);
    expect(validSeed(overrides)).toBe(false);
  });
  test("เหตุผลที่ยืนยันต้องเป็นรูปแบบที่รู้จัก", () => {
    const known: Hazard[] = ["peanut", "custom:c1", "protein:fish", "unverified:custom:c1"];
    expect(valid({ confirmedSafe: known.map((hazard) => reason(hazard)) })).toBe(true);
    for (const hazard of ["shellfish", "protein:crab", "custom:", "unverified:"]) {
      expect(valid({ confirmedSafe: [reason(hazard as Hazard)] })).toBe(false);
    }
    expect(valid({ confirmedSafe: ["peanut"] })).toBe(false);
    expect(valid({ confirmedSafe: [{ ...reason("peanut"), level: "maybe" }] })).toBe(false);
  });
  test("id ของเมนูตั้งต้นต้องขึ้นต้นด้วย seed-", () => {
    expect(validSeed({ id: "pad-thai" })).toBe(false);
  });
});
