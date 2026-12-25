import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;

// ตรวจ build จริงในเบราว์เซอร์จริง รันในเครื่องก่อน push ไม่ได้อยู่ในขั้นตอนของ Cloudflare
export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: true,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "th-TH",
    timezoneId: "Asia/Bangkok",
    trace: "retain-on-failure",
  },
  projects: [
    // Chrome บน Android อนุญาตเซนเซอร์เคลื่อนไหวมาตั้งแต่ต้น ส่วนเบราว์เซอร์ของ Playwright ค้างไว้ที่ prompt
    { name: "android", use: { ...devices["Galaxy S24"], permissions: ["accelerometer"] } },
    { name: "iphone", use: devices["iPhone 15"] },
  ],
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    port: PORT,
    timeout: 120_000,
  },
});
