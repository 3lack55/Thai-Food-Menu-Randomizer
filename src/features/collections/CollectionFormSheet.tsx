import { useState } from "react";
import { FormSheet } from "../../components/FormSheet";
import { MenuChecklist } from "../../components/MenuChecklist";
import { deleteCollection, saveCollection } from "../../data/collections";
import type { AppDatabase } from "../../data/db";
import { sameContent } from "../../domain/sameContent";
import { toggled } from "../../domain/toggled";
import type { Collection, MenuItem } from "../../domain/types";

type Props = { db: AppDatabase; menus: MenuItem[]; collection: Collection | null; onClose: () => void };

export function CollectionFormSheet({ db, menus, collection, onClose }: Props) {
  const [initial] = useState(() => ({ name: collection?.name ?? "", menuIds: collection?.menuIds ?? [] }));
  const [name, setName] = useState(initial.name);
  const [menuIds, setMenuIds] = useState(initial.menuIds);
  // เมนูที่ซ่อนยังอยู่ในชุด แค่ไม่นับและไม่แสดง
  const count = menus.filter(({ id, hidden }) => !hidden && menuIds.includes(id)).length;

  return (
    <FormSheet
      title={collection ? "แก้ไขชุด" : "สร้างชุด"}
      changed={!sameContent({ name, menuIds }, initial)}
      problem={name.trim() ? null : "ใส่ชื่อชุดก่อน"}
      onSave={() => saveCollection(db, { id: collection?.id, name: name.trim(), menuIds })}
      remove={
        collection
          ? {
              label: "ลบชุด",
              title: `ลบชุด${collection.name}`,
              text: "ลบเฉพาะชุดนี้ เมนูในชุดยังอยู่",
              run: () => deleteCollection(db, collection.id),
            }
          : undefined
      }
      onClose={onClose}
    >
      <div className="field">
        <h3>ชื่อชุด</h3>
        <input
          className="text-input"
          aria-label="ชื่อชุด"
          maxLength={60}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <p className="note" role="status">
          เลือกแล้ว {count} เมนู
        </p>
      </div>
      <div>
        <MenuChecklist menus={menus} selected={menuIds} onToggle={(id) => setMenuIds((current) => toggled(current, id))} />
      </div>
    </FormSheet>
  );
}
