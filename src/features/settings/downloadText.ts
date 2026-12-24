export function downloadText(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // ลบ URL ทันที บางเบราว์เซอร์จะยังไม่ได้อ่านไฟล์
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
