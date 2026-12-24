import { z } from "zod";
import type { Collection, CustomIngredient, HistoryEntry, MenuItem, Settings } from "../domain/types";
import { DATABASE_NAME, DEFAULT_SETTINGS, prepareDatabase, type AppDatabase, type SettingsRecord } from "./db";
import { backupDataSchema } from "./schemas";

export type BackupData = {
  menus: MenuItem[];
  collections: Collection[];
  history: HistoryEntry[];
  customIngredients: CustomIngredient[];
  settings: Settings;
};
export type BackupProblem = "invalid" | "newer";

const FORMAT_VERSION = 1;
// ดูแค่หัวไฟล์ก่อน ไฟล์จากรุ่นใหม่กว่าจึงบอกได้ถูกแม้โครงข้อมูลจะต่างไป
const headerSchema = z.object({ app: z.literal(DATABASE_NAME), formatVersion: z.int().positive(), data: z.unknown() });

export async function createBackup(db: AppDatabase): Promise<string> {
  const data = await db.transaction("r", db.tables, async (): Promise<BackupData> => {
    const [menus, collections, history, customIngredients, saved] = await Promise.all([
      db.menus.toArray(),
      db.collections.toArray(),
      db.history.toArray(),
      db.customIngredients.toArray(),
      db.settings.get("settings"),
    ]);
    // ข้อมูลที่บันทึกก่อนมีช่องใหม่ต้องได้ค่าเริ่มต้น ไม่เช่นนั้นไฟล์จะกู้คืนไม่ผ่าน
    const settings: Settings & Partial<Pick<SettingsRecord, "key">> = { ...DEFAULT_SETTINGS, ...saved };
    delete settings.key;
    return { menus, collections, history, customIngredients, settings };
  });
  return JSON.stringify({ app: DATABASE_NAME, formatVersion: FORMAT_VERSION, data });
}

export function readBackup(text: string): BackupData | BackupProblem {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    return "invalid";
  }
  const header = headerSchema.safeParse(file);
  if (!header.success) return "invalid";
  if (header.data.formatVersion > FORMAT_VERSION) return "newer";
  const data = backupDataSchema.safeParse(header.data.data);
  return data.success ? data.data : "invalid";
}

// ล้างและใส่ใน transaction เดียว ล้มกลางทางแล้วข้อมูลเดิมยังอยู่ครบ
export function restoreBackup(db: AppDatabase, data: BackupData): Promise<void> {
  return db.transaction("rw", db.tables, async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
    await db.menus.bulkAdd(data.menus);
    await db.collections.bulkAdd(data.collections);
    await db.history.bulkAdd(data.history);
    await db.customIngredients.bulkAdd(data.customIngredients);
    await db.settings.add({ ...data.settings, key: "settings" });
    // ไฟล์อาจมาจากชุดตั้งต้นรุ่นก่อน
    await prepareDatabase(db);
  });
}
