import Dexie, { type EntityTable } from "dexie";
import type { Collection, CustomIngredient, HistoryEntry, MenuItem, Settings, Theme } from "../domain/types";
import { mergeSeed, type SeedMenu } from "./seed";
import { SEED_MENUS, SEED_VERSION } from "./seedMenus";

// ห้ามเปลี่ยนชื่อ ข้อมูลเดิมในเครื่องผู้ใช้จะหาย
export const DATABASE_NAME = "thai-food-menu-randomizer";

export type SettingsRecord = Settings & { key: "settings" }; // มีแถวเดียว

export const DEFAULT_SETTINGS: Settings = {
  restDays: 3,
  exclusions: [],
  pickedMenuIds: [],
  shakeEnabled: true,
  onboarded: false,
  seedVersion: 0,
  theme: "pandan",
  darkMode: false,
};

export class AppDatabase extends Dexie {
  declare menus: EntityTable<MenuItem, "id">;
  declare collections: EntityTable<Collection, "id">;
  declare history: EntityTable<HistoryEntry, "id">;
  declare customIngredients: EntityTable<CustomIngredient, "id">;
  declare settings: EntityTable<SettingsRecord, "key">;

  constructor(name = DATABASE_NAME) {
    super(name);
    this.version(1).stores({
      menus: "id",
      collections: "id",
      history: "id, menuId, eatenAt",
      customIngredients: "id",
      settings: "key",
    });
  }
}

// รวมชุดตั้งต้นทุกครั้งที่เปิด แท็กที่แก้แล้วจึงถึงผู้ใช้แม้ลืมเพิ่มเลขเวอร์ชัน
export function prepareDatabase(
  db: AppDatabase,
  seedMenus: SeedMenu[] = SEED_MENUS,
  seedVersion: number = SEED_VERSION,
  firstTheme: Theme = DEFAULT_SETTINGS.theme, // ใช้เฉพาะตอนยังไม่มีการตั้งค่า
): Promise<void> {
  return db.transaction("rw", db.menus, db.settings, async () => {
    const settings: SettingsRecord = (await db.settings.get("settings")) ?? {
      ...DEFAULT_SETTINGS,
      theme: firstTheme,
      key: "settings",
    };
    // แอปรุ่นเก่าที่ค้างในแคชต้องไม่ถอยข้อมูลของรุ่นใหม่
    if (settings.seedVersion > seedVersion) return;
    const existing = await db.menus.bulkGet(seedMenus.map((seed) => seed.id));
    await db.menus.bulkPut(seedMenus.map((seed, index) => mergeSeed(existing[index], seed)));
    await db.settings.put({ ...settings, seedVersion });
  });
}
