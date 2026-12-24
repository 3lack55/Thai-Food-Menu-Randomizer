import { CATEGORY_LABELS } from "../domain/label";
import type { Category, MenuItem } from "../domain/types";

type Props = { menus: MenuItem[]; selected: string[]; onToggle: (id: string) => void };

// แยกตามประเภทและไม่แสดงเมนูที่ซ่อน
export function MenuChecklist({ menus, selected, onToggle }: Props) {
  return (Object.keys(CATEGORY_LABELS) as Category[]).map((category) => {
    const items = menus.filter((menu) => menu.category === category && !menu.hidden);
    if (items.length === 0) return null;
    return (
      <fieldset key={category}>
        <legend>{CATEGORY_LABELS[category]}</legend>
        {items.map(({ id, name }) => (
          <label key={id} className="option">
            <input type="checkbox" checked={selected.includes(id)} onChange={() => onToggle(id)} />
            {name}
          </label>
        ))}
      </fieldset>
    );
  });
}
