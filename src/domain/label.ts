import type { PickResult } from "./pick";
import type { Category, Hazard, Ingredient, MenuItem, Price, Protein, Source, SpiceLevel, Warning } from "./types";

export const PROTEIN_LABELS: Record<Protein, string> = {
  pork: "หมู",
  crispy_pork: "หมูกรอบ",
  chicken: "ไก่",
  beef: "เนื้อ",
  duck: "เป็ด",
  fish: "ปลา",
  shrimp: "กุ้ง",
  squid: "ปลาหมึก",
  tofu: "เต้าหู้",
  egg: "ไข่",
  none: "ไม่ใส่เนื้อ",
};

export const SPICE_LABELS: Record<SpiceLevel, string> = {
  0: "ไม่เผ็ด",
  1: "เผ็ดน้อย",
  2: "เผ็ดกลาง",
  3: "เผ็ดมาก",
};

export const INGREDIENT_LABELS: Record<Ingredient, string> = {
  pork: "หมู", chicken: "ไก่", beef: "เนื้อวัว", duck: "เป็ด", fish: "ปลา", shrimp: "กุ้ง", crab: "ปู", mollusc: "หอย",
  squid: "ปลาหมึก", egg: "ไข่", milk: "นม", peanut: "ถั่วลิสง", tree_nut: "ถั่วเปลือกแข็ง", soy: "ถั่วเหลือง",
  wheat: "แป้งสาลี", sesame: "งา", shrimp_paste: "กะปิ", fish_sauce: "น้ำปลา", fermented_fish: "ปลาร้า",
  oyster_sauce: "ซอสหอยนางรม", soy_sauce: "ซีอิ๊ว",
};
export const CATEGORY_LABELS: Record<Category, string> = {
  rice: "ข้าวจานเดียว", noodle: "เส้น", curry: "แกงและต้ม", stirfry: "ผัดและทอด", salad: "ยำและอีสาน", dip: "น้ำพริกและหลน",
};
export const PRICE_LABELS: Record<Price, string> = { 1: "ถูก", 2: "กลาง", 3: "แพง" };
export const SOURCE_LABELS: Record<Source, string> = { cook: "ทำเอง", buy: "ซื้อ" };

export function buildLabel(menu: MenuItem, result: PickResult): string {
  const parts = [menu.name];
  // นับจากตัวเลือกเดิมของเมนู ค่าที่มีแบบเดียวไม่ต้องบอกซ้ำ
  if (result.protein !== null && menu.proteinOptions.length > 1) parts.push(PROTEIN_LABELS[result.protein]);
  if (result.spice !== null && menu.spiceOptions.length > 1) parts.push(SPICE_LABELS[result.spice]);
  if (result.addOn) parts.push(result.addOn.name);
  return parts.join(" · ");
}

export type CustomNames = Record<string, string>; // id ของ CustomIngredient เป็นชื่อ

export function hazardLabel(hazard: Hazard, customNames: CustomNames = {}): string {
  const [kind, ...rest] = hazard.split(":");
  const value = rest.join(":");
  switch (kind) {
    case "custom":
      return customNames[value] ?? "สิ่งที่คุณเพิ่มเอง";
    case "protein":
      return PROTEIN_LABELS[value as Protein];
    case "unverified":
      return `อาจมี${hazardLabel(value as Hazard, customNames)} (ยังไม่ระบุส่วนผสม)`;
    default:
      return INGREDIENT_LABELS[hazard as Ingredient];
  }
}

export function warningTexts(warnings: Warning[], customNames: CustomNames = {}): string[] {
  const labels = (kind: Warning["kind"]) => [
    ...new Set(warnings.filter((warning) => warning.kind === kind).map(({ hazard }) => hazardLabel(hazard, customNames))),
  ];
  const ask = labels("ask");
  const confirmed = labels("confirmed");
  const texts: string[] = [];
  if (ask.length > 0) texts.push(`ถามร้านก่อนสั่ง: มี${ask.join("หรือ")}ไหม ขอไม่ใส่ได้หรือเปล่า`);
  if (confirmed.length > 0) texts.push(`คุณยืนยันว่ากินได้: ${confirmed.join(", ")}`);
  return texts;
}
