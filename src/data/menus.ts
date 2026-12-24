import type { MenuItem } from "../domain/types";
import type { AppDatabase } from "./db";
import { SEED_FIELDS, type SeedField } from "./seed";

export type MenuEdits = Partial<
  Pick<MenuItem, SeedField | "customContains" | "ingredientsKnown" | "favorite" | "hidden">
>;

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
export function saveMenuEdits(db: AppDatabase, id: string, edits: MenuEdits): Promise<void> {
  return db.transaction("rw", db.menus, async () => {
    const menu = await db.menus.get(id);
    if (!menu) throw new Error(`ไม่พบเมนู ${id}`);
    await db.menus.put({ ...menu, ...edits, editedFields: editedFieldsAfter(menu, edits) });
  });
}
