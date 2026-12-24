// src/data/snapshot.test.ts
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { makeMenu } from "../domain/testFixtures";
import { AppDatabase, DEFAULT_SETTINGS, prepareDatabase, type SettingsRecord } from "./db";
import { deleteMeal, loadSnapshot, recordMeal, saveSettings } from "./snapshot";

let db: AppDatabase;
beforeEach(() => { db = new AppDatabase(`snapshot-${crypto.randomUUID()}`); });
afterEach(() => db.delete());

describe("loadSnapshot", () => {
  test("อ่านครบทุกตาราง และแปลงสิ่งที่พิมพ์เองเป็นตารางชื่อ", async () => {
    const menu = makeMenu();
    const meal = { id: "h", menuId: "menu", eatenAt: 1, label: "x" };
    await db.menus.add(menu);
    await db.collections.add({ id: "c", name: "ชุด", menuIds: ["menu"] });
    await db.history.add(meal);
    await db.customIngredients.add({ id: "k", name: "ผักชี" });
    await db.settings.add({ ...DEFAULT_SETTINGS, restDays: 5, key: "settings" });
    expect(await loadSnapshot(db)).toMatchObject({
      menus: [menu], collections: [{ id: "c", name: "ชุด", menuIds: ["menu"] }], history: [meal],
      customNames: { k: "ผักชี" }, settings: { restDays: 5 },
    });
  });
  test("เรียงเมนูและชุดตามชื่อไทย ไม่ใช่ตาม id", async () => {
    await db.menus.bulkAdd([makeMenu({ id: "1", name: "มัสมั่น" }), makeMenu({ id: "2", name: "เกี๊ยว" }), makeMenu({ id: "3", name: "ข้าวผัด" })]);
    await db.collections.bulkAdd([{ id: "1", name: "มื้อดึก", menuIds: [] }, { id: "2", name: "กลางวัน", menuIds: [] }]);
    const { menus, collections } = await loadSnapshot(db);
    expect(menus.map(({ name }) => name)).toEqual(["เกี๊ยว", "ข้าวผัด", "มัสมั่น"]);
    expect(collections.map(({ name }) => name)).toEqual(["กลางวัน", "มื้อดึก"]);
  });
  test("สิ่งที่พิมพ์เองเรียงตามชื่อ", async () => {
    await db.customIngredients.bulkAdd([{ id: "a", name: "ผักชี" }, { id: "b", name: "กระเทียม" }]);
    expect(Object.values((await loadSnapshot(db)).customNames)).toEqual(["กระเทียม", "ผักชี"]);
  });
  test("การตั้งค่าที่บันทึกก่อนมีช่องสี ได้สีเริ่มต้น", async () => {
    const old: Partial<SettingsRecord> = { ...DEFAULT_SETTINGS, restDays: 7, key: "settings" };
    delete old.theme;
    await db.settings.add(old as SettingsRecord);
    expect((await loadSnapshot(db)).settings).toMatchObject({ theme: "pandan", restDays: 7 });
  });
});

describe("บันทึก", () => {
  test("แก้เฉพาะช่องที่ส่งมา และค่าอยู่ต่อหลังเปิดแอปใหม่", async () => {
    await prepareDatabase(db);
    await saveSettings(db, { restDays: 7 });
    await saveSettings(db, { theme: "taro" });
    await prepareDatabase(db);
    expect(await db.settings.get("settings")).toMatchObject({ theme: "taro", restDays: 7, shakeEnabled: true });
  });
  test("บันทึกค่าเดิมซ้ำได้ แต่ฟ้องเมื่อยังไม่มีการตั้งค่า", async () => {
    await expect(saveSettings(db, { theme: "tea" })).rejects.toThrow();
    await prepareDatabase(db);
    await saveSettings(db, { theme: "tea" });
    await expect(saveSettings(db, { theme: "tea" })).resolves.toBeUndefined();
  });
  test("บันทึกมื้อเดียวกันสองครั้งเป็นคนละรายการ", async () => {
    const first = await recordMeal(db, { menuId: "a", eatenAt: 1, label: "a" });
    const second = await recordMeal(db, { menuId: "a", eatenAt: 1, label: "a" });
    expect(await db.history.count()).toBe(2);
    await deleteMeal(db, first);
    expect((await db.history.toArray()).map(({ id }) => id)).toEqual([second]);
  });
});
