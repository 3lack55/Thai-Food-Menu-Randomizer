import { useId, useState } from "react";
import { ChipGroup } from "../../components/ChipGroup";
import { FoodArt } from "../../components/FoodArt";
import { HeartIcon } from "../../components/icons";
import { useSave } from "../../components/save";
import type { AppDatabase } from "../../data/db";
import { saveMenuEdits } from "../../data/menus";
import type { Snapshot } from "../../data/snapshot";
import { CATEGORY_SHORT_LABELS } from "../../domain/label";
import { searchKey } from "../../domain/search";
import { toggled } from "../../domain/toggled";
import type { Category, MenuItem } from "../../domain/types";
import { MenuFormSheet } from "./MenuFormSheet";

const CATEGORIES = (Object.keys(CATEGORY_SHORT_LABELS) as Category[]).map(
  (value) => [value, CATEGORY_SHORT_LABELS[value]] as const,
);

export function MenusScreen({ db, snapshot }: { db: AppDatabase; snapshot: Snapshot }) {
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  // เก็บตัวเมนูตอนเปิด ลบแล้วแผ่นจึงยังอยู่จนปิดเอง null = เพิ่มใหม่
  const [editing, setEditing] = useState<{ menu: MenuItem | null } | null>(null);
  const save = useSave();
  const badgeId = useId();

  const key = searchKey(query);
  const found = snapshot.menus.filter(
    (menu) => (categories.length === 0 || categories.includes(menu.category)) && searchKey(menu.name).includes(key),
  );
  const shown = found.filter(({ hidden }) => !hidden);
  const hidden = found.filter(({ hidden }) => hidden);

  const list = (label: string, menus: MenuItem[]) => (
    <ul className="rows" aria-label={label}>
      {menus.map((menu) => (
        <li key={menu.id}>
          <button
            type="button"
            className="menu-row"
            aria-label={`แก้ไข${menu.name}`}
            aria-describedby={menu.ingredientsKnown ? undefined : `${badgeId}${menu.id}`}
            onClick={() => setEditing({ menu })}
          >
            <span className="category-art">
              <FoodArt category={menu.category} />
            </span>
            <span>
              {menu.name}
              {!menu.ingredientsKnown && (
                <span id={`${badgeId}${menu.id}`} className="badge">
                  ยังไม่ระบุส่วนผสม
                </span>
              )}
            </span>
          </button>
          <button
            type="button"
            className="heart"
            aria-label={`เมนูโปรด ${menu.name}`}
            aria-pressed={menu.favorite}
            onClick={() => void save(() => saveMenuEdits(db, menu.id, { favorite: !menu.favorite }))}
          >
            <HeartIcon />
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="page">
      <div className="row between">
        <h1>เมนู</h1>
        <button type="button" className="secondary" onClick={() => setEditing({ menu: null })}>
          เพิ่มเมนู
        </button>
      </div>
      <input
        type="search"
        className="text-input"
        aria-label="ค้นหาเมนู"
        placeholder="ค้นหาเมนู"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <ChipGroup
        label="กรองตามประเภท"
        options={CATEGORIES}
        selected={categories}
        onToggle={(category) => setCategories((current) => toggled(current, category))}
      />
      {found.length === 0 && (
        <p className="note" role="status">
          ไม่พบเมนูที่ค้นหา
        </p>
      )}
      {shown.length > 0 && list("เมนูทั้งหมด", shown)}
      {hidden.length > 0 && (
        <section>
          <h3>ซ่อนไว้</h3>
          {list("เมนูที่ซ่อนไว้", hidden)}
        </section>
      )}
      {editing && <MenuFormSheet db={db} snapshot={snapshot} menu={editing.menu} onClose={() => setEditing(null)} />}
    </div>
  );
}
