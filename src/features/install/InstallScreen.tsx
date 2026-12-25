import { ThemePicker } from "../../components/ThemePicker";
import type { AppDatabase } from "../../data/db";
import type { Theme } from "../../domain/types";

// navigator.standalone มีเฉพาะ iPhone และ iPad เป็น false เมื่อยังเปิดในเบราว์เซอร์
const standalone = () => (navigator as Navigator & { standalone?: boolean }).standalone;
export const shouldInstall = () => standalone() === false;
// null คือเปิดในเบราว์เซอร์อยู่
export function installedOn(): "iphone" | "other" | null {
  if (standalone() !== undefined) return standalone() ? "iphone" : null;
  return window.matchMedia("(display-mode: standalone)").matches ? "other" : null;
}

// iPhone ไม่ให้เว็บสั่งติดตั้งเอง ทำได้แค่บอกวิธี
export function InstallSteps({ db, theme }: { db: AppDatabase; theme: Theme }) {
  return (
    <>
      <ThemePicker db={db} theme={theme} />
      <p className="note">เลือกสีให้เรียบร้อยก่อนติดตั้ง ไอคอนบน iPhone เปลี่ยนทีหลังต้องติดตั้งใหม่</p>
      <ol className="steps">
        <li>แตะปุ่มแชร์ของ Safari ถ้าไม่เห็น ให้แตะปุ่มจุดสามจุดก่อน</li>
        <li>เลือก "เพิ่มไปยังหน้าจอโฮม" แล้วแตะ "เพิ่ม"</li>
        <li>เปิดแอปจากไอคอนบนหน้าจอโฮม</li>
      </ol>
      <p className="note">ถ้าเปิดลิงก์นี้ในแอปอื่น เช่น LINE ให้เปิดใน Safari ก่อน</p>
    </>
  );
}

export function InstallScreen({ db, theme, onSkip }: { db: AppDatabase; theme: Theme; onSkip: () => void }) {
  return (
    <div className="app">
      <main>
        <div className="page">
          <h1>ติดตั้งลงหน้าจอโฮมก่อน</h1>
          <p>ข้อมูลที่ตั้งไว้ในเบราว์เซอร์อาจไม่ตามไปอยู่ในแอปที่ติดตั้ง จึงควรติดตั้งก่อนเริ่มตั้งค่า</p>
          <InstallSteps db={db} theme={theme} />
        </div>
      </main>
      <div className="page-footer">
        <button type="button" className="secondary" onClick={onSkip}>
          ใช้ในเบราว์เซอร์ต่อ
        </button>
      </div>
    </div>
  );
}
