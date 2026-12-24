import { useState } from "react";
import type { AppDatabase } from "../../data/db";
import type { Snapshot } from "../../data/snapshot";
import type { Collection } from "../../domain/types";
import { CollectionFormSheet } from "./CollectionFormSheet";

type Props = { db: AppDatabase; snapshot: Snapshot; onRandomFrom: (collectionId: string) => void };

export function CollectionsScreen({ db, snapshot, onRandomFrom }: Props) {
  const [editing, setEditing] = useState<{ collection: Collection | null } | null>(null);
  const { menus, collections } = snapshot;
  const visibleIds = new Set(menus.filter(({ hidden }) => !hidden).map(({ id }) => id));

  return (
    <div className="page">
      <div className="row between">
        <h1>ชุดเมนู</h1>
        <button type="button" className="secondary" onClick={() => setEditing({ collection: null })}>
          สร้างชุด
        </button>
      </div>
      {collections.length === 0 ? (
        <p className="note">รวมเมนูที่อยากสุ่มด้วยกันไว้เป็นชุด เช่น มื้อเที่ยงใกล้ที่ทำงาน</p>
      ) : (
        <ul className="cards">
          {collections.map((collection) => (
            <li key={collection.id}>
              <h2>{collection.name}</h2>
              <p className="muted">{collection.menuIds.filter((id) => visibleIds.has(id)).length} เมนู</p>
              <div className="row">
                <button
                  type="button"
                  className="secondary"
                  aria-label={`สุ่มจากชุด${collection.name}`}
                  onClick={() => onRandomFrom(collection.id)}
                >
                  สุ่มจากชุดนี้
                </button>
                <button
                  type="button"
                  className="plain"
                  aria-label={`แก้ไขชุด${collection.name}`}
                  onClick={() => setEditing({ collection })}
                >
                  แก้ไข
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <CollectionFormSheet db={db} menus={menus} collection={editing.collection} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}
