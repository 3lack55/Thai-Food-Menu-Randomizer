// src/data/db.test.ts
import "fake-indexeddb/auto";
import { afterEach, beforeEach, expect, test } from "vitest";
import { makeMenu } from "../domain/testFixtures";
import { AppDatabase, DEFAULT_SETTINGS, prepareDatabase } from "./db";
import type { SeedMenu } from "./seed";
import { SEED_VERSION } from "./seedMenus";

let db: AppDatabase;
beforeEach(() => { db = new AppDatabase("test"); });
afterEach(() => db.delete());

const seed = (id: string, overrides: Partial<SeedMenu> = {}): SeedMenu => ({
  id, name: id, category: "rice", proteinOptions: ["none"], spiceOptions: [0], addOns: [], contains: [], mayContain: [], price: 1,
  sources: ["buy"], ...overrides,
});

test("เปิดครั้งแรกได้ 82 เมนูและค่าเริ่มต้น", async () => {
  await prepareDatabase(db);
  expect(await db.menus.count()).toBe(82);
  expect(await db.settings.toArray()).toEqual([{ ...DEFAULT_SETTINGS, key: "settings", seedVersion: SEED_VERSION }]);
  expect(DEFAULT_SETTINGS).toMatchObject({ restDays: 3, exclusions: [], shakeEnabled: true, onboarded: false });
});

test("ปิดแล้วเปิดใหม่ ข้อมูลของผู้ใช้ยังอยู่", async () => {
  await prepareDatabase(db);
  await db.menus.update("seed-pad-thai", { favorite: true, hidden: true });
  await db.menus.add(makeMenu({ id: "mine", origin: "user" }));
  await db.settings.update("settings", { restDays: 7 });
  db.close();
  db = new AppDatabase("test");
  await prepareDatabase(db);
  expect(await db.menus.count()).toBe(83);
  expect(await db.menus.get("seed-pad-thai")).toMatchObject({ favorite: true, hidden: true });
  expect((await db.settings.get("settings"))?.restDays).toBe(7);
});

test("สีจากตอนติดตั้งใช้เฉพาะครั้งแรก ไม่ทับสีที่เลือกทีหลัง", async () => {
  await prepareDatabase(db, undefined, undefined, "taro");
  expect(await db.settings.get("settings")).toMatchObject({ theme: "taro", darkMode: false });
  await db.settings.update("settings", { theme: "tea" });
  await prepareDatabase(db, undefined, undefined, "taro");
  expect((await db.settings.get("settings"))?.theme).toBe("tea");
});

test("อัปเดตชุดตั้งต้น แก้แท็กที่ผิดและเพิ่มเมนูใหม่ โดยไม่ทับที่ผู้ใช้แก้", async () => {
  await prepareDatabase(db, [seed("seed-a"), seed("seed-b")], 1);
  await db.menus.update("seed-a", { name: "ชื่อของฉัน", editedFields: ["name"] });
  const fixed = { contains: ["peanut" as const] };
  await prepareDatabase(db, [seed("seed-a", fixed), seed("seed-b", fixed), seed("seed-c")], 2);
  expect(await db.menus.get("seed-a")).toMatchObject({ name: "ชื่อของฉัน", contains: ["peanut"] });
  expect(await db.menus.get("seed-b")).toMatchObject({ name: "seed-b", contains: ["peanut"] });
  expect(await db.menus.count()).toBe(3);
  expect((await db.settings.get("settings"))?.seedVersion).toBe(2);
});

test("แก้แท็กแต่ลืมเพิ่มเลขเวอร์ชัน ผู้ใช้ยังได้แท็กใหม่", async () => {
  await prepareDatabase(db, [seed("seed-a")], 1);
  await prepareDatabase(db, [seed("seed-a", { contains: ["peanut"] })], 1);
  expect((await db.menus.get("seed-a"))?.contains).toEqual(["peanut"]);
});

test("แอปรุ่นเก่าไม่ถอยข้อมูลของรุ่นใหม่", async () => {
  await prepareDatabase(db, [seed("seed-a", { contains: ["peanut"] })], 2);
  await prepareDatabase(db, [seed("seed-a")], 1);
  expect((await db.menus.get("seed-a"))?.contains).toEqual(["peanut"]);
  expect((await db.settings.get("settings"))?.seedVersion).toBe(2);
});

test("อัปเดตล้มกลางทาง ข้อมูลเดิมอยู่ครบ", async () => {
  await prepareDatabase(db, [seed("seed-a")], 1);
  const broken = seed("seed-b", { name: (() => "เก็บไม่ได้") as unknown as string });
  await expect(prepareDatabase(db, [seed("seed-a", { name: "ใหม่" }), broken], 2)).rejects.toThrow();
  expect((await db.menus.toArray()).map((menu) => menu.name)).toEqual(["seed-a"]);
  expect((await db.settings.get("settings"))?.seedVersion).toBe(1);
});

test("เปิดสองแท็บพร้อมกันครั้งแรก", async () => {
  const other = new AppDatabase("test");
  await Promise.all([prepareDatabase(db), prepareDatabase(other)]);
  expect(await db.menus.count()).toBe(82);
  expect(await db.settings.count()).toBe(1);
  other.close();
});
