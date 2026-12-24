import type { Collection } from "../domain/types";
import type { AppDatabase } from "./db";

// ไม่มี id คือสร้างใหม่
export async function saveCollection(
  db: AppDatabase,
  { id = crypto.randomUUID(), name, menuIds }: Omit<Collection, "id"> & { id?: string },
): Promise<void> {
  await db.collections.put({ id, name, menuIds });
}

export async function deleteCollection(db: AppDatabase, id: string): Promise<void> {
  await db.collections.delete(id);
}
