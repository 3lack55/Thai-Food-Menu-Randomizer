import { SaveNotice, useSave } from "../../components/save";
import type { AppDatabase } from "../../data/db";
import { saveSettings, type Snapshot } from "../../data/snapshot";
import { ExclusionEditor } from "./ExclusionEditor";

export function WelcomeScreen({ db, snapshot }: { db: AppDatabase; snapshot: Snapshot }) {
  const save = useSave();
  const { exclusions } = snapshot.settings;

  return (
    <div className="app">
      <main>
        <div className="page">
          <h1>มีอะไรที่แพ้หรือไม่ชอบไหม</h1>
          <p>แอปจะเลี่ยงเมนูที่มีสิ่งนั้นให้ แก้ได้ทุกเมื่อในแท็บตั้งค่า</p>
          <ExclusionEditor db={db} exclusions={exclusions} customNames={snapshot.customNames} />
        </div>
      </main>
      <div className="page-footer">
        <SaveNotice />
        <button type="button" className="primary" onClick={() => void save(() => saveSettings(db, { onboarded: true }))}>
          {exclusions.length > 0 ? "เริ่มใช้แอป" : "ข้ามไปก่อน"}
        </button>
      </div>
    </div>
  );
}
