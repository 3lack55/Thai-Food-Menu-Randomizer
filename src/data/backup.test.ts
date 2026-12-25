// src/data/backup.test.ts
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { allergy, makeMenu, reason } from "../domain/testFixtures";
import { createBackup, readBackup, restoreBackup, type BackupData } from "./backup";
import { AppDatabase, DEFAULT_SETTINGS, prepareDatabase, type SettingsRecord } from "./db";
import { SEED_MENUS, SEED_VERSION } from "./seedMenus";

let db: AppDatabase;
const dump = async (from = db) => Object.fromEntries(await Promise.all(from.tables.map(async (t) => [t.name, await t.toArray()] as const)));
const parsed = (text: string) => JSON.parse(text) as { formatVersion: unknown; app: string; data: BackupData };
const custom = { target: { kind: "custom" as const, customId: "k" } };

beforeEach(async () => {
  db = new AppDatabase(`backup-${crypto.randomUUID()}`);
  await prepareDatabase(db);
  await db.menus.add(makeMenu({
    id: "mine", name: "ของฉัน", origin: "user", proteinOptions: [], spiceOptions: [], price: null, sources: [], ingredientsKnown: false,
    customContains: ["k"], confirmedSafe: [reason("unverified:custom:k"), reason("protein:pork")],
  }));
  await db.menus.update("seed-pad-thai", { name: "ผัดไทยของฉัน", editedFields: ["name"], favorite: true });
  await db.collections.add({ id: "c", name: "ชุด", menuIds: ["mine", "gone"] });
  await db.history.add({ id: "h", menuId: "gone", eatenAt: 5, label: "ที่ลบแล้ว" });
  await db.customIngredients.add({ id: "k", name: "ผักชี" });
  await db.settings.update("settings", {
    exclusions: [allergy("shrimp", { allowedSeasonings: ["shrimp_paste"], onMayContain: "ask" }), allergy("egg", custom)],
    theme: "tea", darkMode: true, restDays: 0, onboarded: true, pickedMenuIds: ["mine"],
  });
});
afterEach(async () => {
  vi.restoreAllMocks();
  await db.delete();
});

describe("สำรองแล้วกู้คืน", () => {
  test("ลงเครื่องใหม่ได้ข้อมูลเท่าเดิมทุกตาราง และแทนที่ของเดิมทั้งหมด", async () => {
    const before = await dump();
    const data = readBackup(await createBackup(db));
    if (typeof data === "string") throw new Error(data);
    const other = new AppDatabase(`other-${crypto.randomUUID()}`);
    await prepareDatabase(other);
    await other.menus.add(makeMenu({ id: "old", origin: "user" }));
    await restoreBackup(other, data);
    expect(await dump(other)).toEqual(before);
    await other.delete();
  });
  test("การตั้งค่าที่บันทึกก่อนมีช่องสี สำรองแล้วกู้คืนได้", async () => {
    const old: Partial<SettingsRecord> = { ...DEFAULT_SETTINGS, key: "settings" };
    delete old.theme;
    await db.settings.put(old as SettingsRecord);
    expect(readBackup(await createBackup(db))).toMatchObject({ settings: { theme: "pandan" } });
  });
  test("ไฟล์ที่สำรองก่อนมีโหมดมืด ยังกู้คืนได้และได้โหมดสว่าง", async () => {
    const file = JSON.parse(await createBackup(db)) as { data: { settings: Partial<SettingsRecord> } };
    delete file.data.settings.darkMode;
    expect(readBackup(JSON.stringify(file))).toMatchObject({ settings: { theme: "tea", darkMode: false } });
  });
  test("ไฟล์จากชุดตั้งต้นรุ่นก่อน ได้เมนูที่ขาดและแท็กล่าสุด แต่ของที่ผู้ใช้แก้ยังอยู่", async () => {
    const data = readBackup(await createBackup(db)) as BackupData;
    const menus = data.menus
      .filter(({ id }) => id !== "seed-khao-pad")
      .map((menu) => (menu.id === "seed-pad-thai" ? { ...menu, contains: [] } : menu));
    await restoreBackup(db, { ...data, menus, settings: { ...data.settings, seedVersion: 1 } });
    expect(await db.menus.count()).toBe(SEED_MENUS.length + 1);
    expect(await db.menus.get("seed-pad-thai")).toMatchObject({ name: "ผัดไทยของฉัน", contains: ["fish_sauce"], favorite: true });
    expect((await db.settings.get("settings"))?.seedVersion).toBe(SEED_VERSION);
  });
  test("ล้มกลางทาง ข้อมูลเดิมยังอยู่ครบ", async () => {
    const before = await dump();
    const data = readBackup(await createBackup(db)) as BackupData;
    vi.spyOn(db.settings, "add").mockRejectedValueOnce(new Error("เต็ม"));
    await expect(restoreBackup(db, { ...data, menus: [], history: [] })).rejects.toThrow();
    expect(await dump()).toEqual(before);
  });
});

describe("ตรวจไฟล์", () => {
  const edit = async (change: (file: ReturnType<typeof parsed>) => void) => {
    const file = parsed(await createBackup(db));
    change(file);
    return readBackup(JSON.stringify(file));
  };
  test.each(["", "ไม่ใช่ JSON", "null", "[]", "{}"])("ไฟล์ที่ไม่ใช่ไฟล์สำรอง: %s", (text) => {
    expect(readBackup(text)).toBe("invalid");
  });
  test("ไฟล์จากรุ่นใหม่กว่า บอกแยกจากไฟล์เสีย แม้โครงข้อมูลจะต่างไป", async () => {
    expect(await edit((file) => { file.formatVersion = 2; file.data = { tables: [] } as never; })).toBe("newer");
  });
  test.each<[string, (file: ReturnType<typeof parsed>) => void]>([
    ["มาจากแอปอื่น", (file) => { file.app = "other"; }],
    ["ไม่มีเลขรุ่น", (file) => { file.formatVersion = undefined; }],
    ["เลขรุ่นเป็น 0", (file) => { file.formatVersion = 0; }],
    ["ขาดตาราง", (file) => { delete (file.data as Partial<BackupData>).history; }],
    ["ส่วนผสมที่ไม่รู้จัก", (file) => { file.data.menus[0]!.contains = ["plastic" as never]; }],
    ["id ซ้ำ", (file) => { file.data.menus.push(file.data.menus[0]!); }],
    ["วันพักติดลบ", (file) => { file.data.settings.restDays = -1; }],
    ["วันพักเกินที่ตั้งได้", (file) => { file.data.settings.restDays = 31; }],
    ["เวลากินไม่ใช่ตัวเลข", (file) => { file.data.history[0]!.eatenAt = "5" as never; }],
    ["รายการไม่กินชี้ไปของที่ไม่มี", (file) => { file.data.customIngredients = []; }],
  ])("ไฟล์เสีย: %s", async (_, change) => {
    expect(await edit(change)).toBe("invalid");
  });
});
