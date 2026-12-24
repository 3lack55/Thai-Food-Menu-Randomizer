import { useState } from "react";
import { BottomSheet } from "../../components/BottomSheet";
import { CATEGORY_LABELS } from "../../domain/label";
import type { Category, MenuItem } from "../../domain/types";
import { toggled } from "../../domain/toggled";

type Props = { menus: MenuItem[]; pickedIds: string[]; onChange: (ids: string[]) => void; onClose: () => void };

export function MenuPickerSheet({ menus, pickedIds, onChange, onClose }: Props) {
  // จำค่าที่ติ๊กไว้ในแผ่นด้วย แตะเร็ว ๆ ก่อนฐานข้อมูลส่งค่าใหม่กลับมาแล้วจะไม่หาย
  const [ids, setIds] = useState(pickedIds);

  const toggle = (id: string) => {
    const next = toggled(ids, id);
    setIds(next);
    onChange(next);
  };

  return (
    <BottomSheet title="เลือกเมนูที่จะสุ่ม" onClose={onClose}>
      {(Object.keys(CATEGORY_LABELS) as Category[]).map((category) => {
        const items = menus.filter((menu) => menu.category === category && !menu.hidden);
        if (items.length === 0) return null;
        return (
          <fieldset key={category}>
            <legend>{CATEGORY_LABELS[category]}</legend>
            {items.map(({ id, name }) => (
              <label key={id} className="option">
                <input type="checkbox" checked={ids.includes(id)} onChange={() => toggle(id)} />
                {name}
              </label>
            ))}
          </fieldset>
        );
      })}
    </BottomSheet>
  );
}
