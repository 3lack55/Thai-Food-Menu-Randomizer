import { THEMES, type Theme } from "./domain/types";

// เปลี่ยนสีทั้งหน้า ไอคอน และ manifest ที่เบราว์เซอร์ใช้ตอนติดตั้ง
export function applyAppearance(theme: Theme, dark: boolean): void {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.mode = dark ? "dark" : "light";
  for (const link of document.querySelectorAll<HTMLLinkElement>("link[data-themed]")) {
    link.href = link.dataset.themed!.replace("{theme}", theme);
  }
  // แถบสถานะของมือถือใช้สีเดียวกับพื้นหลัง
  const background = getComputedStyle(root).getPropertyValue("--bg").trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", background);
  try {
    // สคริปต์ใน index.html อ่านก่อนวาดหน้าแรก ค่าจริงอยู่ในฐานข้อมูล
    localStorage.setItem("appearance", JSON.stringify({ theme, dark, background }));
  } catch (error) {
    console.warn(error);
  }
}

// แอปที่ติดตั้งบน iPhone ไม่ได้ข้อมูลจาก Safari สีที่เลือกก่อนติดตั้งจึงมากับ start_url
export function installedTheme(search: string): Theme | undefined {
  const theme = new URLSearchParams(search).get("theme");
  return THEMES.find((value) => value === theme);
}
