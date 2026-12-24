export type AppStatus = { kind: "loading" } | { kind: "ready"; menuCount: number } | { kind: "failed" };

function statusMessage(status: AppStatus): string {
  switch (status.kind) {
    case "loading":
      return "กำลังเตรียมเมนู";
    case "ready":
      return `มีเมนูพร้อมสุ่ม ${status.menuCount} เมนู`;
    case "failed":
      return "เปิดข้อมูลในเครื่องไม่ได้ ถ้าใช้โหมดไม่ระบุตัวตนอยู่ ให้เปิดในโหมดปกติ";
  }
}

export function App({ status }: { status: AppStatus }) {
  return (
    <>
      <h1>สุ่มเมนูอาหารไทย</h1>
      <p>{statusMessage(status)}</p>
    </>
  );
}
