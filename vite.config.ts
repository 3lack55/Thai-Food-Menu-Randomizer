import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "prompt",
      manifest: false, // มีสี่ไฟล์ตามสีของแอปใน public/ เลือกใช้ใน src/appearance.ts
      workbox: { globPatterns: ["**/*.{js,css,html,svg,woff2}"] },
    }),
  ],
  test: {
    projects: [
      { extends: true, test: { name: "logic", environment: "node", include: ["src/**/*.test.ts"] } },
      // เทสต์ที่กรอกฟอร์มยาวเกิน 5 วินาทีได้เมื่อเครื่องทำงานหนัก
      { extends: true, test: { name: "screens", environment: "jsdom", testTimeout: 30_000, include: ["src/**/*.test.tsx"], setupFiles: ["src/test/setup.ts"] } },
    ],
  },
});
