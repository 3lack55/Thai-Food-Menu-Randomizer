import { setLevel } from "../domain/exclusionList";
import { searchKey } from "../domain/search";
import type { Exclusion, ExclusionLevel } from "../domain/types";
import type { AppDatabase } from "./db";

// อ่านแล้วเขียนใน transaction เดียว แตะติดกันเร็ว ๆ จึงไม่ทับกัน
export function updateExclusions(db: AppDatabase, change: (exclusions: Exclusion[]) => Exclusion[]): Promise<void> {
  return db.transaction("rw", db.settings, async () => {
    const settings = await db.settings.get("settings");
    if (!settings) throw new Error("ยังไม่มีการตั้งค่าให้แก้");
    await db.settings.put({ ...settings, exclusions: change(settings.exclusions) });
  });
}

export function addCustomExclusion(db: AppDatabase, name: string, level: ExclusionLevel): Promise<void> {
  return db.transaction("rw", db.customIngredients, db.settings, async () => {
    const existing = (await db.customIngredients.toArray()).find((item) => searchKey(item.name) === searchKey(name));
    const customId = existing?.id ?? crypto.randomUUID();
    if (!existing) await db.customIngredients.add({ id: customId, name: name.trim() });
    await updateExclusions(db, (current) => setLevel(current, [{ kind: "custom", customId }], level));
  });
}

export function deleteCustomIngredient(db: AppDatabase, id: string): Promise<void> {
  return db.transaction("rw", db.customIngredients, db.settings, db.menus, async () => {
    await db.customIngredients.delete(id);
    await updateExclusions(db, (current) => setLevel(current, [{ kind: "custom", customId: id }], null));
    await db.menus.toCollection().modify((menu) => {
      menu.customContains = menu.customContains.filter((other) => other !== id);
      menu.confirmedSafe = menu.confirmedSafe.filter(({ hazard }) => !hazard.endsWith(`custom:${id}`));
    });
  });
}
