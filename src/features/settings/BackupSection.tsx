import { useState, type ChangeEvent } from "react";
import { ConfirmSheet } from "../../components/ConfirmSheet";
import { useSave } from "../../components/save";
import { createBackup, readBackup, restoreBackup, type BackupData, type BackupProblem } from "../../data/backup";
import type { AppDatabase } from "../../data/db";
import { downloadText } from "./downloadText";

const PROBLEM_TEXTS: Record<BackupProblem, string> = {
  invalid: "ไฟล์นี้ไม่ใช่ไฟล์สำรองของแอป หรือไฟล์เสีย ข้อมูลในเครื่องยังเหมือนเดิม",
  newer: "ไฟล์นี้มาจากแอปรุ่นใหม่กว่า อัปเดตแอปก่อนแล้วลองอีกครั้ง ข้อมูลในเครื่องยังเหมือนเดิม",
};

// วันที่ตามเครื่อง ไม่ใช่ UTC
function backupName(time: number): string {
  const date = new Date(time);
  const two = (value: number) => String(value).padStart(2, "0");
  return `thai-menu-backup-${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}.json`;
}

type Props = { db: AppDatabase; now: () => number; onRestored: () => void };

export function BackupSection({ db, now, onRestored }: Props) {
  const save = useSave();
  const [exporting, setExporting] = useState(false);
  const [chosen, setChosen] = useState<BackupData | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const download = () => save(async () => downloadText(backupName(now()), await createBackup(db)));

  const choose = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    // ล้างค่าไว้ เลือกไฟล์เดิมซ้ำจึงยังเกิดเหตุการณ์
    input.value = "";
    if (!file) return;
    setMessage(null);
    const result = readBackup(await file.text().catch(() => ""));
    if (typeof result === "string") setMessage(PROBLEM_TEXTS[result]);
    else setChosen(result);
  };

  const restore = async (data: BackupData) => {
    if (!(await save(() => restoreBackup(db, data)))) return;
    setMessage("กู้คืนข้อมูลแล้ว");
    onRestored();
  };

  return (
    <section>
      <h3>สำรองข้อมูล</h3>
      <p className="note">ข้อมูลอยู่ในเครื่องนี้เท่านั้น เก็บไฟล์สำรองไว้เผื่อเปลี่ยนเครื่องหรือเบราว์เซอร์ลบข้อมูล</p>
      <div className="row">
        <button type="button" className="secondary" onClick={() => setExporting(true)}>
          บันทึกไฟล์สำรอง
        </button>
        <label className="secondary file-button">
          กู้คืนจากไฟล์
          <input type="file" accept=".json,application/json" onChange={(event) => void choose(event)} />
        </label>
      </div>
      {message && (
        <p className="note" role="status">
          {message}
        </p>
      )}
      {exporting && (
        <ConfirmSheet
          title="บันทึกไฟล์สำรอง"
          text="ไฟล์นี้มีรายการอาหารที่คุณแพ้หรือไม่ชอบอยู่ด้วย และคนที่ได้ไฟล์จะอ่านได้ เก็บไว้ในที่ที่มีแค่คุณเปิดได้"
          confirmLabel="บันทึกไฟล์"
          onConfirm={() => void download()}
          onClose={() => setExporting(false)}
        />
      )}
      {chosen && (
        <ConfirmSheet
          title="แทนที่ข้อมูลในเครื่องนี้ไหม"
          text={`ไฟล์มี ${chosen.menus.length} เมนู ${chosen.collections.length} ชุด และประวัติ ${chosen.history.length} มื้อ ข้อมูลที่อยู่ในเครื่องตอนนี้จะหายทั้งหมด`}
          confirmLabel="แทนที่"
          onConfirm={() => void restore(chosen)}
          onClose={() => setChosen(null)}
        />
      )}
    </section>
  );
}
