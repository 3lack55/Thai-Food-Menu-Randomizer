// src/domain/exclusionList.test.ts
import { expect, test } from "vitest";
import { findExclusion, setLevel, SHELLFISH, updateExclusion } from "./exclusionList";
import { allergy, dislike } from "./testFixtures";
import type { Ingredient } from "./types";

const target = (ingredient: Ingredient) => ({ kind: "builtin" as const, ingredient });
const custom = (customId: string) => ({ kind: "custom" as const, customId });

test("ตั้ง เปลี่ยน และเอาระดับออก โดยไม่กระทบรายการอื่น", () => {
  const added = setLevel([dislike("milk")], [target("shrimp")], "allergy");
  expect(added).toEqual([dislike("milk"), allergy("shrimp")]);
  expect(setLevel(added, [target("shrimp")], "dislike")).toEqual([dislike("milk"), dislike("shrimp")]);
  expect(setLevel(added, [target("shrimp")], null)).toEqual([dislike("milk")]);
});
test("กดแพ้ทั้งกลุ่ม คงเครื่องปรุงที่ปลดไว้ของตัวที่แพ้อยู่แล้ว และเข้มขึ้นสำหรับตัวที่แค่ไม่ชอบ", () => {
  const shrimp = allergy("shrimp", { allowedSeasonings: ["shrimp_paste"], onMayContain: "ask" });
  const all = setLevel([shrimp, dislike("crab")], SHELLFISH.map(target), "allergy");
  expect(all).toHaveLength(4);
  expect(findExclusion(all, target("shrimp"))).toEqual(shrimp);
  expect(findExclusion(all, target("crab"))).toEqual(allergy("crab"));
});
test("เปลี่ยนไปไม่ชอบแล้วกลับมาแพ้ ได้ค่าที่ปลอดภัยที่สุดใหม่", () => {
  const relaxed = [allergy("shrimp", { allowedSeasonings: ["shrimp_paste"], onMayContain: "ask" })];
  const again = setLevel(setLevel(relaxed, [target("shrimp")], "dislike"), [target("shrimp")], "allergy");
  expect(again).toEqual([allergy("shrimp")]);
});
test("สิ่งที่พิมพ์เองแยกตาม id และไม่ปนกับรายการในแอป", () => {
  const list = setLevel([allergy("egg")], [custom("a"), custom("b")], "dislike");
  expect(setLevel(list, [custom("a")], null)).toEqual([allergy("egg"), { ...dislike("egg"), target: custom("b") }]);
  expect(findExclusion(list, custom("egg"))).toBeUndefined();
});
test("แก้รายละเอียดเฉพาะรายการนั้น", () => {
  expect(updateExclusion([allergy("fish"), allergy("egg")], target("fish"), { onMayContain: "ask" }))
    .toEqual([allergy("fish", { onMayContain: "ask" }), allergy("egg")]);
});
