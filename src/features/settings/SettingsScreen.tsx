import { useState } from "react";
import { BottomSheet } from "../../components/BottomSheet";
import { CaretIcon } from "../../components/icons";
import { useSave } from "../../components/save";
import { ThemePicker } from "../../components/ThemePicker";
import type { AppDatabase } from "../../data/db";
import { saveSettings, type Snapshot } from "../../data/snapshot";
import { MAX_REST_DAYS } from "../../domain/types";
import { ExclusionsSheet } from "../exclusions/ExclusionsSheet";
import { installedOn, InstallSteps, shouldInstall } from "../install/InstallScreen";
import { useInstall } from "../install/prompt";
import type { Motion } from "../random/motion";
import { BackupSection } from "./BackupSection";
import { HistorySheet } from "./HistorySheet";

// เปลี่ยนไอคอนที่ติดตั้งไปแล้วไม่ได้จากในแอป แต่ละระบบมีขั้นตอนของตัวเอง
const ICON_NOTES = {
  iphone: "ไอคอนบน iPhone เปลี่ยนตามเองไม่ได้ ถ้าอยากเปลี่ยน ให้สำรองข้อมูลด้านล่างก่อน แล้วลบแอปและติดตั้งใหม่",
  other: "ไอคอนบนหน้าจอหลักจะเปลี่ยนหลังคุณยืนยันการอัปเดตแอปใน Chrome อาจไม่ขึ้นทันที",
};

type Props = {
  db: AppDatabase;
  snapshot: Snapshot;
  motion: Motion;
  onMealDeleted: (mealId: string) => void;
  now: () => number;
  onRestored: () => void;
};

export function SettingsScreen({ db, snapshot, motion, onMealDeleted, now, onRestored }: Props) {
  const [sheet, setSheet] = useState<"exclusions" | "history" | "install" | null>(null);
  const save = useSave();
  const { history, settings } = snapshot;
  const install = useInstall() ?? (shouldInstall() ? () => setSheet("install") : null);
  const installed = installedOn();
  const iconNote = installed && ICON_NOTES[installed];

  return (
    <div className="page">
      <h1>ตั้งค่า</h1>
      <div>
        {install && (
          <button type="button" className="setting-row" onClick={install}>
            <span>ติดตั้งเป็นแอปในเครื่อง</span>
            <CaretIcon />
          </button>
        )}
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
        <label className="setting-row">
          <span>โหมดมืด</span>
          <input
            type="checkbox"
            checked={settings.darkMode}
            onChange={(event) => {
              const darkMode = event.target.checked;
              void save(() => saveSettings(db, { darkMode }));
            }}
          />
        </label>
        <button type="button" className="setting-row" onClick={() => setSheet("history")}>
          <span>ประวัติ</span>
          <span className="muted">{history.length} มื้อ</span>
          <CaretIcon />
        </button>
      </div>
      <ThemePicker db={db} theme={settings.theme} />
      {iconNote && <p className="note">{iconNote}</p>}
      <BackupSection db={db} now={now} onRestored={onRestored} />

      {sheet === "exclusions" && <ExclusionsSheet db={db} snapshot={snapshot} onClose={() => setSheet(null)} />}
      {sheet === "install" && (
        <BottomSheet title="ติดตั้งลงหน้าจอโฮม" onClose={() => setSheet(null)}>
          <div className="page">
            <p>ข้อมูลที่ตั้งไว้ใน Safari อาจไม่ตามไปอยู่ในแอป ให้บันทึกไฟล์สำรองไว้ก่อน</p>
            <InstallSteps db={db} theme={settings.theme} />
          </div>
        </BottomSheet>
      )}
      {sheet === "history" && (
        <HistorySheet db={db} history={history} onDeleted={onMealDeleted} onClose={() => setSheet(null)} />
      )}
    </div>
  );
}
