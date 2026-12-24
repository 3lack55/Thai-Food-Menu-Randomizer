import type { PickResult } from "./pick";
import type { MenuItem, Protein, SpiceLevel } from "./types";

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

export function buildLabel(menu: MenuItem, result: PickResult): string {
  const parts = [menu.name];
  // นับจากตัวเลือกเดิมของเมนู ค่าที่มีแบบเดียวไม่ต้องบอกซ้ำ
  if (result.protein !== null && menu.proteinOptions.length > 1) parts.push(PROTEIN_LABELS[result.protein]);
  if (result.spice !== null && menu.spiceOptions.length > 1) parts.push(SPICE_LABELS[result.spice]);
  if (result.addOn) parts.push(result.addOn.name);
  return parts.join(" · ");
}
