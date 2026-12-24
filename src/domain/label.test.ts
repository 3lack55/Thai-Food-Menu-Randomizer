// src/domain/label.test.ts
import { expect, test } from "vitest";
import { buildLabel, PROTEIN_LABELS, SPICE_LABELS } from "./label";
import type { PickResult } from "./pick";
import { makeMenu } from "./testFixtures";

const result = (overrides: Partial<PickResult>): PickResult => ({
  menuId: "menu", protein: null, spice: null, addOn: null, ...overrides,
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
