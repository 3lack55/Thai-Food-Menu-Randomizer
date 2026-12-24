import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App, type AppStatus } from "./App";
import { AppDatabase, prepareDatabase } from "./data/db";

const root = document.getElementById("root");
if (!root) throw new Error("#root not found");

const reactRoot = createRoot(root);
const db = new AppDatabase();

function show(status: AppStatus) {
  reactRoot.render(
    <StrictMode>
      <App status={status} />
    </StrictMode>,
  );
}

async function start() {
  show({ kind: "loading" });
  try {
    await prepareDatabase(db);
    show({ kind: "ready", menuCount: await db.menus.count() });
  } catch (error) {
    console.error(error);
    show({ kind: "failed" });
  }
  // ขอไม่ให้เบราว์เซอร์ลบข้อมูลเอง ไม่รอผลเพราะบางเบราว์เซอร์ถามผู้ใช้ก่อน และไม่ได้สิทธิ์แอปก็ยังใช้ได้
  navigator.storage?.persist?.().catch((error: unknown) => console.warn(error));
}

void start();
