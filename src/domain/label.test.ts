// src/domain/label.test.ts
import { expect, test } from "vitest";
import {
  buildLabel, CATEGORY_LABELS, hazardLabel, INGREDIENT_LABELS, PRICE_LABELS, PROTEIN_LABELS, SOURCE_LABELS, SPICE_LABELS,
  warningTexts,
} from "./label";
import type { PickResult } from "./pick";
import { makeMenu } from "./testFixtures";

const result = (overrides: Partial<PickResult>): PickResult => ({
  menuId: "menu", protein: null, spice: null, addOn: null, warnings: [], ...overrides,
});
const kaprao = makeMenu({
  name: "ข้าวผัดกะเพรา", proteinOptions: ["pork", "crispy_pork", "chicken", "none"], spiceOptions: [1, 2, 3],
});

test("คำที่ใช้บนหน้าจอ", () => {
  expect(PROTEIN_LABELS).toEqual({
    pork: "หมู", crispy_pork: "หมูกรอบ", chicken: "ไก่", beef: "เนื้อ", duck: "เป็ด", fish: "ปลา",
    shrimp: "กุ้ง", squid: "ปลาหมึก", tofu: "เต้าหู้", egg: "ไข่", none: "ไม่ใส่เนื้อ",
  });
  expect(SPICE_LABELS).toEqual({ 0: "ไม่เผ็ด", 1: "เผ็ดน้อย", 2: "เผ็ดกลาง", 3: "เผ็ดมาก" });
});
test("คำของส่วนผสม ประเภท งบ และที่มา", () => {
  expect(INGREDIENT_LABELS).toEqual({
    pork: "หมู", chicken: "ไก่", beef: "เนื้อวัว", duck: "เป็ด", fish: "ปลา", shrimp: "กุ้ง", crab: "ปู", mollusc: "หอย",
    squid: "ปลาหมึก", egg: "ไข่", milk: "นม", peanut: "ถั่วลิสง", tree_nut: "ถั่วเปลือกแข็ง", soy: "ถั่วเหลือง",
    wheat: "แป้งสาลี", sesame: "งา", shrimp_paste: "กะปิ", fish_sauce: "น้ำปลา", fermented_fish: "ปลาร้า",
    oyster_sauce: "ซอสหอยนางรม", soy_sauce: "ซีอิ๊ว",
  });
  expect(CATEGORY_LABELS).toEqual({
    rice: "ข้าวจานเดียว", noodle: "เส้น", curry: "แกงและต้ม", stirfry: "ผัดและทอด", salad: "ยำและอีสาน", dip: "น้ำพริกและหลน",
  });
  expect(PRICE_LABELS).toEqual({ 1: "ถูก", 2: "กลาง", 3: "แพง" });
  expect(SOURCE_LABELS).toEqual({ cook: "ทำเอง", buy: "ซื้อ" });
});
test("แสดงครบทุกส่วนตามลำดับ", () => {
  const addOn = { name: "ไข่ดาว", contains: ["egg" as const] };
  expect(buildLabel(kaprao, result({ protein: "crispy_pork", spice: 2, addOn }))).toBe(
    "ข้าวผัดกะเพรา · หมูกรอบ · เผ็ดกลาง · ไข่ดาว",
  );
});
test("มีเนื้อและความเผ็ดแบบเดียว แสดงแค่ชื่อ", () => {
  const menu = makeMenu({ name: "ข้าวมันไก่", proteinOptions: ["chicken"], spiceOptions: [0] });
  expect(buildLabel(menu, result({ protein: "chicken", spice: 0 }))).toBe("ข้าวมันไก่");
});
test("ยังไม่ระบุ แสดงแค่ชื่อ", () => {
  const menu = makeMenu({ name: "เมนูของฉัน", proteinOptions: [], spiceOptions: [] });
  expect(buildLabel(menu, result({}))).toBe("เมนูของฉัน");
});
test("สุ่มได้ none จากหลายตัวเลือก", () => {
  expect(buildLabel(kaprao, result({ protein: "none", spice: 1 }))).toBe("ข้าวผัดกะเพรา · ไม่ใส่เนื้อ · เผ็ดน้อย");
});

test("เหตุผลที่ตัดเป็นภาษาไทย", () => {
  const names = { c1: "ผักชี" };
  expect(hazardLabel("shrimp_paste")).toBe("กะปิ");
  expect(hazardLabel("protein:crispy_pork")).toBe("หมูกรอบ");
  expect(hazardLabel("custom:c1", names)).toBe("ผักชี");
  expect(hazardLabel("custom:deleted", names)).toBe("สิ่งที่คุณเพิ่มเอง");
  expect(hazardLabel("unverified:peanut")).toBe("อาจมีถั่วลิสง (ยังไม่ระบุส่วนผสม)");
  expect(hazardLabel("unverified:custom:c1", names)).toBe("อาจมีผักชี (ยังไม่ระบุส่วนผสม)");
});
test("คำเตือนในผลลัพธ์ รวมคำที่ซ้ำ", () => {
  expect(warningTexts([])).toEqual([]);
  expect(
    warningTexts([
      { kind: "ask", hazard: "peanut" }, { kind: "ask", hazard: "shrimp" },
      { kind: "confirmed", hazard: "fish" }, { kind: "confirmed", hazard: "protein:fish" }, { kind: "confirmed", hazard: "custom:c1" },
    ], { c1: "ผักชี" }),
  ).toEqual(["ถามร้านก่อนสั่ง: มีถั่วลิสงหรือกุ้งไหม ขอไม่ใส่ได้หรือเปล่า", "คุณยืนยันว่ากินได้: ปลา, ผักชี"]);
});
