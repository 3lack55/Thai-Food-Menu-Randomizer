import { useSyncExternalStore } from "react";

// มีเฉพาะ Chrome, Edge และเบราว์เซอร์ตระกูลเดียวกัน TypeScript จึงยังไม่รู้จัก
type InstallEvent = Event & { prompt: () => Promise<unknown> };

let waiting: InstallEvent | null = null;
const listeners = new Set<() => void>();
function keep(event: InstallEvent | null) {
  waiting = event;
  for (const listener of listeners) listener();
}

// ต้องเริ่มฟังก่อนวาดหน้าจอ เบราว์เซอร์ส่งมาครั้งเดียวและไม่รอ
export function listenForInstall() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); // ใช้ปุ่มของแอปแทนแถบของเบราว์เซอร์
    keep(event as InstallEvent);
  });
  window.addEventListener("appinstalled", () => keep(null));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// คืนฟังก์ชันติดตั้ง หรือ null เมื่อติดตั้งแล้วหรือเบราว์เซอร์ไม่ให้แอปขอ
export function useInstall(): (() => void) | null {
  const event = useSyncExternalStore(subscribe, () => waiting);
  if (!event) return null;
  return () => {
    keep(null); // ใช้ได้ครั้งเดียว ถ้าผู้ใช้ยกเลิก เบราว์เซอร์จะส่งมาให้ใหม่เอง
    event.prompt().catch((error: unknown) => console.warn(error));
  };
}
