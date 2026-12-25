import { useState } from "react";
import { CaretIcon } from "../../components/icons";
import { useSave } from "../../components/save";
import type { AppDatabase } from "../../data/db";
import { saveSettings, type Snapshot } from "../../data/snapshot";
import { MAX_REST_DAYS, THEMES, type Theme } from "../../domain/types";
import { ExclusionsSheet } from "../exclusions/ExclusionsSheet";
import type { Motion } from "../random/motion";
import { BackupSection } from "./BackupSection";
import { HistorySheet } from "./HistorySheet";

const THEME_LABELS: Record<Theme, string> = { pandan: "ใบเตย", taro: "เผือก", pink: "นมเย็น", tea: "ชาไทย" };

type Props = {
  db: AppDatabase;
  snapshot: Snapshot;
  motion: Motion;
  onMealDeleted: (mealId: string) => void;
  now: () => number;
  onRestored: () => void;
};

export function SettingsScreen({ db, snapshot, motion, onMealDeleted, now, onRestored }: Props) {
  const [sheet, setSheet] = useState<"exclusions" | "history" | null>(null);
  const save = useSave();
  const { history, settings } = snapshot;

  return (
    <div className="page">
      <h1>ตั้งค่า</h1>
      <div>
        <button type="button" className="setting-row" onClick={() => setSheet("exclusions")}>
          <span>ไม่กินสิ่งนี้</span>
          <span className="muted">{settings.exclusions.length} อย่าง</span>
          <CaretIcon />
        </button>
        <label className="setting-row">
          <span>พักเมนูที่เพิ่งกิน</span>
          <select
            value={settings.restDays}
            onChange={(event) => {
              const restDays = Number(event.target.value);
              void save(() => saveSettings(db, { restDays }));
            }}
          >
            {Array.from({ length: MAX_REST_DAYS + 1 }, (_, days) => (
              <option key={days} value={days}>
                {days === 0 ? "ไม่พัก" : `${days} วัน`}
              </option>
            ))}
          </select>
        </label>
        <label className="setting-row">
          <span>เขย่าเครื่องเพื่อสุ่ม</span>
          <input
            type="checkbox"
            checked={settings.shakeEnabled}
            onChange={(event) => {
              const shakeEnabled = event.target.checked;
              // ขอก่อนบันทึก iPhone ยอมให้ถามเฉพาะระหว่างการแตะ
              if (shakeEnabled && motion.access === "ask") void motion.request();
              void save(() => saveSettings(db, { shakeEnabled }));
            }}
          />
        </label>
        {motion.access === "denied" && settings.shakeEnabled && (
          <p className="note" role="status">
            เครื่องไม่ให้ใช้เซนเซอร์ ถ้าเปลี่ยนใจให้ปิดแอปแล้วเปิดใหม่ ระหว่างนี้แตะหรือลากกระบอกแทนได้
          </p>
        )}
        <button type="button" className="setting-row" onClick={() => setSheet("history")}>
          <span>ประวัติ</span>
          <span className="muted">{history.length} มื้อ</span>
          <CaretIcon />
        </button>
      </div>
      <fieldset className="themes">
        <legend>สีของแอป</legend>
        {THEMES.map((value) => (
          // data-theme ที่ label ให้ตัวอย่างสีแสดงสีของตัวเอง
          <label key={value} className="row" data-theme={value}>
            <input
              type="radio"
              name="theme"
              checked={settings.theme === value}
              onChange={() => void save(() => saveSettings(db, { theme: value }))}
            />
            <span className="swatch" />
            {THEME_LABELS[value]}
          </label>
        ))}
      </fieldset>
      <BackupSection db={db} now={now} onRestored={onRestored} />

      {sheet === "exclusions" && <ExclusionsSheet db={db} snapshot={snapshot} onClose={() => setSheet(null)} />}
      {sheet === "history" && (
        <HistorySheet db={db} history={history} onDeleted={onMealDeleted} onClose={() => setSheet(null)} />
      )}
    </div>
  );
}
