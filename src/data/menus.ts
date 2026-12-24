import { coversReason } from "../domain/exclusions";
import type { CutReason, MenuItem } from "../domain/types";
import type { AppDatabase } from "./db";
import { SEED_FIELDS, type SeedField } from "./seed";

export type MenuEdits = Partial<
  Pick<MenuItem, SeedField | "customContains" | "confirmedSafe" | "ingredientsKnown" | "favorite" | "hidden">
>;

export type MenuDraft = Pick<MenuItem, SeedField | "customContains" | "ingredientsKnown" | "hidden">;

// ฟอร์มอาจส่งค่าเดิมกลับมาคนละลำดับ จึงเรียง array ทุกชั้นก่อนเทียบ
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).sort().join()}]`;
  if (typeof value !== "object" || value === null) return JSON.stringify(value);
  const entries = Object.entries(value).sort(([a], [b]) => a.localeCompare(b));
  return `{${entries.map(([key, item]) => `${key}:${canonical(item)}`).join()}}`;
}

function editedFieldsAfter(menu: MenuItem, edits: MenuEdits): string[] {
  if (menu.origin !== "seed") return menu.editedFields;
  const changed = SEED_FIELDS.filter(
    (field) => edits[field] !== undefined && canonical(edits[field]) !== canonical(menu[field]),
  );
  return [...new Set([...menu.editedFields, ...changed])];
}

// การแก้เมนูทุกทางต้องผ่านที่นี่ เพราะเป็นที่เดียวที่จดว่าผู้ใช้แก้ช่องไหน
function updateMenu(db: AppDatabase, id: string, editsFor: (menu: MenuItem) => MenuEdits): Promise<void> {
  return db.transaction("rw", db.menus, async () => {
    const menu = await db.menus.get(id);
    if (!menu) throw new Error(`ไม่พบเมนู ${id}`);
    const edits = editsFor(menu);
    await db.menus.put({ ...menu, ...edits, editedFields: editedFieldsAfter(menu, edits) });
  });
}

export function saveMenuEdits(db: AppDatabase, id: string, edits: MenuEdits): Promise<void> {
  return updateMenu(db, id, () => edits);
}

// รวมกับที่ยืนยันไว้เดิมใน transaction เดียว การกดซ้อนกันจึงไม่ทับกัน
export function confirmSafe(db: AppDatabase, id: string, reasons: CutReason[]): Promise<void> {
  return updateMenu(db, id, ({ confirmedSafe }) => {
    const added = reasons.filter((reason) => !confirmedSafe.some((confirmed) => coversReason(confirmed, reason)));
    return { confirmedSafe: [...confirmedSafe, ...added] };
  });
}

// ล้างทุกเหตุผลของเมนูนั้น เมนูจึงกลับไปถูกตัดตามรายการไม่กินปัจจุบัน
export function undoConfirmedSafe(db: AppDatabase, id: string): Promise<void> {
  return updateMenu(db, id, () => ({ confirmedSafe: [] }));
}

export async function addMenu(db: AppDatabase, draft: MenuDraft): Promise<void> {
  await db.menus.add({
    ...draft, id: crypto.randomUUID(), origin: "user", editedFields: [], confirmedSafe: [], favorite: false,
  });
}

// ลบได้เฉพาะเมนูที่เพิ่มเอง เมนูตั้งต้นจะกลับมาตอนเปิดแอปครั้งหน้าอยู่ดี จึงให้ซ่อนแทน
// ประวัติเก็บชื่อเป็นข้อความไว้แล้ว จึงไม่ต้องแตะ
export function deleteMenu(db: AppDatabase, id: string): Promise<void> {
  return db.transaction("rw", db.menus, db.collections, db.settings, async () => {
    const menu = await db.menus.get(id);
    if (menu?.origin !== "user") throw new Error(`ลบเมนู ${id} ไม่ได้`);
    const without = (ids: string[]) => ids.filter((other) => other !== id);
    await db.menus.delete(id);
    await db.collections.toCollection().modify((collection) => {
      collection.menuIds = without(collection.menuIds);
    });
    const settings = await db.settings.get("settings");
    if (settings) await db.settings.put({ ...settings, pickedMenuIds: without(settings.pickedMenuIds) });
  });
}
