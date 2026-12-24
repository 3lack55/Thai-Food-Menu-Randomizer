// src/features/menus/menuForm.test.ts
import { describe, expect, test } from "vitest";
import { makeMenu } from "../../domain/testFixtures";
import { formValues, sameNameMenu, setAddOns, toDraft, toggleIngredient } from "./menuForm";

const egg = { name: "ไข่ดาว", contains: ["egg" as const] };

describe("toDraft", () => {
  test("กรอกแค่ชื่อกับประเภท ที่เหลือเป็นยังไม่ระบุ", () => {
    expect(toDraft({ ...formValues(null), name: " ข้าวแกง ", category: "rice" })).toEqual({
      name: "ข้าวแกง", category: "rice", proteinOptions: [], spiceOptions: [], addOns: [], contains: [], mayContain: [],
      price: null, sources: [], customContains: [], ingredientsKnown: false, hidden: false,
    });
  });
  test("ขาดชื่อหรือประเภท บันทึกไม่ได้", () => {
    expect(toDraft({ ...formValues(null), name: "  ", category: "rice" })).toBeNull();
    expect(toDraft({ ...formValues(null), name: "ข้าวแกง" })).toBeNull();
  });
  test("เปิดเมนูเดิมแล้วบันทึกโดยไม่แก้ ได้ค่าเดิม และทิ้งแถวของเพิ่มที่ไม่มีชื่อ", () => {
    const menu = makeMenu({ addOns: [egg], contains: ["fish_sauce"], hidden: true, customContains: ["k"] });
    const values = formValues(menu);
    expect(menu).toMatchObject(toDraft(values)!);
    expect(toDraft({ ...values, addOns: [egg, { name: " ", contains: [] }] })?.addOns).toEqual([egg]);
  });
});
test("ส่วนผสมหนึ่งอยู่ได้กลุ่มเดียว", () => {
  const values = formValues(makeMenu({ contains: ["egg"], mayContain: ["peanut"] }));
  expect(toggleIngredient(values, "contains", "peanut")).toMatchObject({ contains: ["egg", "peanut"], mayContain: [] });
  expect(toggleIngredient(values, "mayContain", "egg")).toMatchObject({ contains: [], mayContain: ["peanut", "egg"] });
  expect(toggleIngredient(values, "contains", "egg")).toMatchObject({ contains: [], mayContain: ["peanut"] });
});
test("ของเพิ่มใหม่หรือเปลี่ยนชื่อ ต้องยืนยันส่วนผสมใหม่ ส่วนการลบหรือแก้ส่วนผสมไม่ต้อง", () => {
  const values = formValues(makeMenu({ addOns: [egg] }));
  const blank = setAddOns(values, [egg, { name: "", contains: [] }]);
  expect(blank.ingredientsKnown).toBe(true);
  expect(setAddOns(blank, [egg, { name: "ก", contains: [] }]).ingredientsKnown).toBe(false);
  expect(setAddOns(values, [{ ...egg, name: "กุ้งทอด" }]).ingredientsKnown).toBe(false);
  expect(setAddOns(values, [{ ...egg, contains: ["egg", "milk"] }]).ingredientsKnown).toBe(true);
  const two = setAddOns({ ...values, ingredientsKnown: true }, [egg, { name: "หมูกรอบ", contains: ["pork"] }]);
  expect(setAddOns({ ...two, ingredientsKnown: true }, [two.addOns[1]!]).ingredientsKnown).toBe(true);
});
test("ชื่อซ้ำไม่สนช่องว่าง ไม่นับตัวเอง และไม่นับชื่อว่าง", () => {
  const menus = [makeMenu({ id: "a", name: "ข้าวผัด" })];
  expect(sameNameMenu(menus, "ข้าว ผัด", undefined)?.id).toBe("a");
  expect(sameNameMenu(menus, "ข้าวผัด", "a")).toBeUndefined();
  expect(sameNameMenu([makeMenu({ name: "" })], " ", undefined)).toBeUndefined();
});
