import { useState } from "react";
import { useInstall } from "./prompt";

const LATER = "install-later";

function read(): boolean {
  try {
    return localStorage.getItem(LATER) !== null;
  } catch {
    return false;
  }
}

// ชวนครั้งเดียว ปิดแล้วยังติดตั้งได้จากแท็บตั้งค่า
export function InstallBar() {
  const install = useInstall();
  const [later, setLater] = useState(read);

  if (!install || later) return null;
  const postpone = () => {
    setLater(true);
    try {
      localStorage.setItem(LATER, "1");
    } catch (error) {
      console.warn(error);
    }
  };
  return (
    <div className="update-bar install-bar" role="region" aria-label="ติดตั้งแอป">
      <span>ติดตั้งเป็นแอปในเครื่อง</span>
      <span className="row">
        <button type="button" className="plain" onClick={postpone}>
          ไว้ก่อน
        </button>
        <button type="button" className="secondary" onClick={install}>
          ติดตั้ง
        </button>
      </span>
    </div>
  );
}
