import { saveSettings } from "../../data/snapshot";
import type { AppDatabase } from "../../data/db";
import { THEMES, type Theme } from "../../domain/types";

const THEME_LABELS: Record<Theme, string> = { pandan: "ใบเตย", taro: "เผือก", pink: "นมเย็น", tea: "ชาไทย" };

export function SettingsScreen({ db, theme }: { db: AppDatabase; theme: Theme }) {
  return (
    <div className="settings">
      <h1>ตั้งค่า</h1>
      <fieldset className="themes">
        <legend>สีของแอป</legend>
        {THEMES.map((value) => (
          // data-theme ที่ label ให้ตัวอย่างสีแสดงสีของตัวเอง
          <label key={value} className="row" data-theme={value}>
            <input
              type="radio"
              name="theme"
              checked={theme === value}
              onChange={() => {
                saveSettings(db, { theme: value }).catch((error: unknown) => console.error(error));
              }}
            />
            <span className="swatch" />
            {THEME_LABELS[value]}
          </label>
        ))}
      </fieldset>
    </div>
  );
}
