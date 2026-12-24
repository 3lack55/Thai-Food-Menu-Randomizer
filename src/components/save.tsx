import { createContext, useContext, useState, type ReactNode } from "react";

type Save = (task: () => Promise<unknown>) => Promise<boolean>;

const SaveContext = createContext<{ save: Save; failed: boolean } | null>(null);

function useSaveContext() {
  const context = useContext(SaveContext);
  if (!context) throw new Error("ต้องอยู่ใน SaveProvider");
  return context;
}

// การบันทึกทุกจุดผ่านที่นี่ จึงไม่มีจุดไหนล้มเงียบ
export function SaveProvider({ children }: { children: ReactNode }) {
  const [failed, setFailed] = useState(false);
  const save: Save = async (task) => {
    setFailed(false);
    try {
      await task();
      return true;
    } catch (error) {
      console.error(error);
      setFailed(true);
      return false;
    }
  };
  return <SaveContext value={{ save, failed }}>{children}</SaveContext>;
}

// คืน false เมื่อล้ม และแจ้งผู้ใช้แล้ว
export function useSave(): Save {
  return useSaveContext().save;
}

export function SaveNotice() {
  return useSaveContext().failed ? (
    <p className="warning save-notice" role="alert">
      บันทึกไม่สำเร็จ ลองกดอีกครั้ง
    </p>
  ) : null;
}
