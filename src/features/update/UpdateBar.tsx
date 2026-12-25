import { useEffect, useRef, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

export function UpdateBar() {
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>();
  const chosen = useRef(false); // ผู้ใช้กดอัปเดตในแท็บนี้
  const replaced = useRef(false); // รุ่นใหม่เข้าคุมแท็บนี้แล้ว จากการกดในแท็บอื่น
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    // เกิดในทุกแท็บ จึงโหลดใหม่เฉพาะแท็บที่ผู้ใช้กด ไม่รีเฟรชกลางการใช้งานของแท็บอื่น
    onNeedReload: () => {
      if (chosen.current) location.reload();
      else replaced.current = true;
    },
    onRegisteredSW: (_url, registered) => setRegistration(registered),
  });

  // แอปที่ติดตั้งแล้วมักเปิดค้างไว้ จึงตรวจรุ่นใหม่ทุกครั้งที่กลับมาเห็น
  useEffect(() => {
    if (!registration) return;
    const check = () => {
      if (document.visibilityState !== "visible") return;
      registration.update().catch(() => {}); // ออฟไลน์อยู่ ครั้งหน้าค่อยตรวจ
    };
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [registration]);

  const update = () => {
    if (replaced.current) location.reload();
    else {
      chosen.current = true;
      void updateServiceWorker();
    }
  };

  if (!needRefresh) return null;
  return (
    <div className="update-bar" role="status">
      <span>มีแอปรุ่นใหม่</span>
      <button type="button" className="secondary" onClick={update}>
        อัปเดต
      </button>
    </div>
  );
}
