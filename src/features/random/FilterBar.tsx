import { useState } from "react";
import { BottomSheet } from "../../components/BottomSheet";
import { CaretIcon } from "../../components/icons";
import { PRICE_LABELS, PROTEIN_LABELS, SOURCE_LABELS, SPICE_LABELS } from "../../domain/label";
import type { Filters } from "../../domain/pick";
import { PROTEINS } from "../../domain/types";
import { toggled } from "../../domain/toggled";

// ประเภทมีปุ่มพร้อมภาพอยู่บนหน้าแล้ว ที่นี่จึงเหลือ 4 กลุ่ม
type GroupKey = Exclude<keyof Filters, "categories">;
type Value = Filters[GroupKey][number];

const GROUPS: { key: GroupKey; label: string; options: (readonly [Value, string])[] }[] = [
  { key: "proteins", label: "เนื้อสัตว์", options: PROTEINS.map((value) => [value, PROTEIN_LABELS[value]] as const) },
  { key: "spices", label: "ความเผ็ด", options: ([0, 1, 2, 3] as const).map((value) => [value, SPICE_LABELS[value]] as const) },
  { key: "prices", label: "งบ", options: ([1, 2, 3] as const).map((value) => [value, PRICE_LABELS[value]] as const) },
  { key: "sources", label: "ทำเอง/ซื้อ", options: (["cook", "buy"] as const).map((value) => [value, SOURCE_LABELS[value]] as const) },
];

export function FilterBar({ filters, onChange }: { filters: Filters; onChange: (filters: Filters) => void }) {
  const [openKey, setOpenKey] = useState<GroupKey | null>(null);
  const open = GROUPS.find(({ key }) => key === openKey);

  return (
    <>
      <div className="chips">
        {GROUPS.map(({ key, label }) => {
          const count = filters[key].length;
          return (
            <button key={key} type="button" className={count > 0 ? "chip active" : "chip"} onClick={() => setOpenKey(key)}>
              {label}
              {count > 0 && ` ${count}`}
              <CaretIcon />
            </button>
          );
        })}
      </div>
      {open && (
        <BottomSheet title={open.label} onClose={() => setOpenKey(null)}>
          {open.options.map(([value, label]) => (
            <label key={value} className="option">
              <input
                type="checkbox"
                checked={(filters[open.key] as Value[]).includes(value)}
                onChange={() => onChange({ ...filters, [open.key]: toggled<Value>(filters[open.key], value) })}
              />
              {label}
            </label>
          ))}
        </BottomSheet>
      )}
    </>
  );
}
