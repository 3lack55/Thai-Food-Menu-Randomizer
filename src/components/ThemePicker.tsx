import { useId } from "react";
import type { AppDatabase } from "../data/db";
import { saveSettings } from "../data/snapshot";
import { THEMES, type Theme } from "../domain/types";
import { useSave } from "./save";

const THEME_LABELS: Record<Theme, string> = { pandan: "ใบเตย", taro: "เผือก", pink: "นมเย็น", tea: "ชาไทย" };

export function ThemePicker({ db, theme }: { db: AppDatabase; theme: Theme }) {
  const group = useId(); // แผ่นวิธีติดตั้งซ้อนอยู่บนหน้าตั้งค่าได้
  const save = useSave();
  return (
    <fieldset className="themes">
      <legend>สีของแอปและไอคอน</legend>
      {THEMES.map((value) => (
        <label key={value} className="row">
          <input
            type="radio"
            name={group}
            checked={theme === value}
            onChange={() => void save(() => saveSettings(db, { theme: value }))}
          />
          <img src={`/icons/${value}.svg`} alt="" />
          {THEME_LABELS[value]}
        </label>
      ))}
    </fieldset>
  );
}
