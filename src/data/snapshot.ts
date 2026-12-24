import type { CustomNames } from "../domain/label";
import type { Collection, HistoryEntry, MenuItem, Settings } from "../domain/types";
import { DEFAULT_SETTINGS, type AppDatabase } from "./db";

export type Snapshot = {
  menus: MenuItem[];
  collections: Collection[];
  history: HistoryEntry[];
  customNames: CustomNames;
  settings: Settings;
};

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, "th");

// อ่านใน transaction เดียว หน้าจอจึงไม่เห็นข้อมูลที่เปลี่ยนไปแค่บางตาราง
export function loadSnapshot(db: AppDatabase): Promise<Snapshot> {
  return db.transaction("r", [db.menus, db.collections, db.history, db.customIngredients, db.settings], async () => {
    const [menus, collections, history, customIngredients, saved] = await Promise.all([
      db.menus.toArray(),
      db.collections.toArray(),
      db.history.toArray(),
      db.customIngredients.toArray(),
      db.settings.get("settings"),
    ]);
    return {
      menus: menus.sort(byName),
      collections: collections.sort(byName),
      history,
      customNames: Object.fromEntries(customIngredients.sort(byName).map(({ id, name }) => [id, name])),
      // ข้อมูลที่บันทึกก่อนมีช่องใหม่ ได้ค่าเริ่มต้นของช่องที่ขาด
      settings: { ...DEFAULT_SETTINGS, ...saved },
    };
  });
}

// แก้เฉพาะช่องที่ส่งมา การบันทึกที่ซ้อนกันจึงไม่ทับช่องของกัน
export async function saveSettings(db: AppDatabase, changes: Partial<Settings>): Promise<void> {
  const updated = await db.settings.update("settings", changes);
  if (updated === 0) throw new Error("ยังไม่มีการตั้งค่าให้แก้");
}

export async function recordMeal(db: AppDatabase, meal: Omit<HistoryEntry, "id">): Promise<string> {
  const id = crypto.randomUUID();
  await db.history.add({ ...meal, id });
  return id;
}

export async function deleteMeal(db: AppDatabase, id: string): Promise<void> {
  await db.history.delete(id);
}
