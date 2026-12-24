// src/data/menus.test.ts
import "fake-indexeddb/auto";
import { afterEach, beforeEach, expect, test } from "vitest";
import { makeMenu, reason } from "../domain/testFixtures";
import { AppDatabase } from "./db";
import { confirmSafe, saveMenuEdits, undoConfirmedSafe } from "./menus";

let db: AppDatabase;
const egg = { name: "ไข่ดาว", contains: ["egg" as const] };
const menu = makeMenu({
  id: "seed-a", name: "เดิม", proteinOptions: ["pork", "chicken"], spiceOptions: [1, 2], addOns: [egg], contains: ["fish_sauce"],
});
beforeEach(async () => {
  db = new AppDatabase("test-menus");
  await db.menus.add(menu);
});
afterEach(() => db.delete());

test("จดเฉพาะช่องที่ค่าเปลี่ยนจริง และสะสมจากครั้งก่อน", async () => {
  await saveMenuEdits(db, "seed-a", { name: "ใหม่", price: 1, contains: ["fish_sauce"] });
  expect(await db.menus.get("seed-a")).toEqual({ ...menu, name: "ใหม่", editedFields: ["name"] });
  await saveMenuEdits(db, "seed-a", { contains: ["fish_sauce", "peanut"] });
  expect((await db.menus.get("seed-a"))?.editedFields).toEqual(["name", "contains"]);
});

test("บันทึกฟอร์มโดยไม่แก้ หรือแค่สลับลำดับ ไม่นับว่าแก้", async () => {
  const { name, category, addOns, contains, price, sources } = menu;
  await saveMenuEdits(db, "seed-a", {
    name, category, addOns: structuredClone(addOns), contains, price, sources: [...sources].reverse(),
    proteinOptions: ["chicken", "pork"], spiceOptions: [2, 1],
  });
  expect((await db.menus.get("seed-a"))?.editedFields).toEqual([]);
});

test("แก้ของเพิ่มนับว่าแก้", async () => {
  await saveMenuEdits(db, "seed-a", { addOns: [{ ...egg, contains: ["egg", "fish_sauce"] }] });
  expect((await db.menus.get("seed-a"))?.editedFields).toEqual(["addOns"]);
});

test("กดโปรด ซ่อน หรือติดแท็กเอง ไม่นับว่าแก้", async () => {
  const own = { favorite: true, hidden: true, customContains: ["c1"] };
  await saveMenuEdits(db, "seed-a", own);
  expect(await db.menus.get("seed-a")).toEqual({ ...menu, ...own });
});

test("เมนูที่ผู้ใช้เพิ่มเองไม่ต้องจดช่องที่แก้", async () => {
  await db.menus.add(makeMenu({ id: "mine", origin: "user" }));
  await saveMenuEdits(db, "mine", { name: "ใหม่", ingredientsKnown: true });
  expect(await db.menus.get("mine")).toMatchObject({ name: "ใหม่", editedFields: [] });
});

test("ไม่พบเมนู แจ้ง error และไม่สร้างเมนูใหม่", async () => {
  await expect(saveMenuEdits(db, "missing", { name: "x" })).rejects.toThrow("missing");
  expect(await db.menus.count()).toBe(1);
});

test("ยืนยันว่ากินได้ สะสมไม่ซ้ำ ไม่นับว่าแก้ และยกเลิกได้", async () => {
  const asDislike = reason("peanut", { level: "dislike" });
  await confirmSafe(db, "seed-a", [asDislike, reason("egg")]);
  await confirmSafe(db, "seed-a", [asDislike, reason("egg", { certain: false }), reason("protein:pork")]);
  expect((await db.menus.get("seed-a"))?.confirmedSafe).toEqual([asDislike, reason("egg"), reason("protein:pork")]);
  await confirmSafe(db, "seed-a", [reason("peanut")]);
  expect(await db.menus.get("seed-a")).toEqual({
    ...menu, confirmedSafe: [asDislike, reason("egg"), reason("protein:pork"), reason("peanut")],
  });
  await saveMenuEdits(db, "seed-a", { confirmedSafe: [] });
  expect(await db.menus.get("seed-a")).toEqual(menu);
  await expect(confirmSafe(db, "missing", [reason("peanut")])).rejects.toThrow("missing");
});

test("ยกเลิกการยืนยันล้างทุกเหตุผลของเมนูนั้น และไม่นับว่าแก้เมนู", async () => {
  await db.menus.add({ ...menu, id: "seed-b", confirmedSafe: [reason("fish")] });
  await confirmSafe(db, "seed-a", [reason("peanut"), reason("shrimp")]);
  await undoConfirmedSafe(db, "seed-a");
  expect(await db.menus.get("seed-a")).toEqual(menu);
  expect((await db.menus.get("seed-b"))?.confirmedSafe).toEqual([reason("fish")]);
});
