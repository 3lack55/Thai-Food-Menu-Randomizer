import { useState } from "react";
import { BottomSheet } from "../../components/BottomSheet";
import { MenuChecklist } from "../../components/MenuChecklist";
import { toggled } from "../../domain/toggled";
import type { MenuItem } from "../../domain/types";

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
      <MenuChecklist menus={menus} selected={ids} onToggle={toggle} />
    </BottomSheet>
  );
}
