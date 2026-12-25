import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { App, Message } from "./App";
import { installedTheme } from "./appearance";
import { AppDatabase, prepareDatabase } from "./data/db";
import { InstallBar } from "./features/install/InstallBar";
import { listenForInstall } from "./features/install/prompt";
import { UpdateBar } from "./features/update/UpdateBar";
// ตัวอักษรอยู่ในแอป จึงใช้ออฟไลน์ได้และไม่เรียกเว็บอื่น
import "@fontsource/mitr/latin-500.css";
import "@fontsource/mitr/thai-500.css";
import "@fontsource/anuphan/latin-500.css";
import "@fontsource/anuphan/latin-600.css";
import "@fontsource/anuphan/latin-700.css";
import "@fontsource/anuphan/thai-500.css";
import "@fontsource/anuphan/thai-600.css";
import "@fontsource/anuphan/thai-700.css";
import "./styles/themes.css";
import "./styles/app.css";
import "./styles/manage.css";
import "./styles/motion.css";

const root = document.getElementById("root");
if (!root) throw new Error("#root not found");

const reactRoot = createRoot(root);
const db = new AppDatabase();

// แถบอัปเดตอยู่นอกหน้าจอ เปิดฐานข้อมูลไม่ได้ก็ยังรับรุ่นแก้ได้
function show(screen: ReactNode) {
  reactRoot.render(
    <StrictMode>
      <UpdateBar />
      <InstallBar />
      {screen}
    </StrictMode>,
  );
}

async function start() {
  show(<Message text="กำลังเตรียมเมนู" />);
  try {
    await prepareDatabase(db, undefined, undefined, installedTheme(location.search));
    show(<App db={db} />);
  } catch (error) {
    console.error(error);
    show(<Message text="เปิดข้อมูลในเครื่องไม่ได้ ถ้าใช้โหมดไม่ระบุตัวตนอยู่ ให้เปิดในโหมดปกติ" />);
  }
  // ขอไม่ให้เบราว์เซอร์ลบข้อมูลเอง ไม่รอผลเพราะบางเบราว์เซอร์ถามผู้ใช้ก่อน และไม่ได้สิทธิ์แอปก็ยังใช้ได้
  navigator.storage?.persist?.().catch((error: unknown) => console.warn(error));
}

listenForInstall();
void start();
