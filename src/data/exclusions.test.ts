// src/data/exclusions.test.ts
import "fake-indexeddb/auto";
import { afterEach, beforeEach, expect, test } from "vitest";
import { setLevel } from "../domain/exclusionList";
import { allergy, makeMenu, reason } from "../domain/testFixtures";
import type { Ingredient } from "../domain/types";
import { AppDatabase, DEFAULT_SETTINGS } from "./db";
import { addCustomExclusion, deleteCustomIngredient, updateExclusions } from "./exclusions";

let db: AppDatabase;
const exclusions = async () => (await db.settings.get("settings"))!.exclusions;
beforeEach(async () => {
  db = new AppDatabase(`exclusions-${crypto.randomUUID()}`);
  await db.settings.add({ ...DEFAULT_SETTINGS, restDays: 5, key: "settings" });
});
afterEach(() => db.delete());

test("แตะหลายรายการพร้อมกัน ไม่ทับกัน และไม่แตะการตั้งค่าอื่น", async () => {
  const add = (ingredient: Ingredient) =>
    updateExclusions(db, (current) => setLevel(current, [{ kind: "builtin", ingredient }], "allergy"));
  await Promise.all([add("egg"), add("milk"), add("fish")]);
  expect(await exclusions()).toEqual([allergy("egg"), allergy("milk"), allergy("fish")]);
  expect((await db.settings.get("settings"))?.restDays).toBe(5);
});
test("พิมพ์ชื่อเดิมซ้ำใช้ตัวเดิมและเปลี่ยนแค่ระดับ", async () => {
  await addCustomExclusion(db, " ผักชี ", "dislike");
  await addCustomExclusion(db, "ผัก ชี", "allergy");
  const [custom, ...others] = await db.customIngredients.toArray();
  expect(others).toEqual([]);
  expect(custom?.name).toBe("ผักชี");
  expect(await exclusions()).toMatchObject([{ target: { kind: "custom", customId: custom!.id }, level: "allergy" }]);
});
test("ลบสิ่งที่พิมพ์เอง หายจากรายการไม่กินและแท็กของทุกเมนู", async () => {
  await addCustomExclusion(db, "ผักชี", "allergy");
  const { id } = (await db.customIngredients.toArray())[0]!;
  await updateExclusions(db, (current) => [...current, allergy("egg")]);
  await db.menus.bulkAdd([makeMenu({ id: "a", customContains: [id, "other"] }), makeMenu({ id: "b", customContains: ["other"] })]);
  await db.menus.update("a", { confirmedSafe: [reason(`custom:${id}`), reason(`unverified:custom:${id}`), reason("egg")] });
  await deleteCustomIngredient(db, id);
  expect(await db.customIngredients.count()).toBe(0);
  expect(await exclusions()).toEqual([allergy("egg")]);
  expect((await db.menus.toArray()).map(({ customContains }) => customContains)).toEqual([["other"], ["other"]]);
  // การยืนยันที่ค้างอยู่จะขึ้นเป็นรายการที่ไม่มีชื่อ
  expect((await db.menus.get("a"))?.confirmedSafe).toEqual([reason("egg")]);
});
