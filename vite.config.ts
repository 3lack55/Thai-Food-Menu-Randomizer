import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // ที่อยู่บน GitHub Pages ใช้เป็น start_url, scope และ id ของแอปที่ติดตั้งด้วย
  base: "/Thai-Food-Menu-Randomizer/",
  plugins: [
    react(),
    VitePWA({
      registerType: "prompt",
      manifest: {
        id: "/Thai-Food-Menu-Randomizer/",
        start_url: "/Thai-Food-Menu-Randomizer/",
        scope: "/Thai-Food-Menu-Randomizer/",
        name: "สุ่มเมนูอาหารไทย",
        short_name: "สุ่มเมนู",
        description: "สุ่มเมนูอาหารไทยแบบเซียมซี ใช้ออฟไลน์ได้",
        lang: "th",
        display: "standalone",
        background_color: "#FFFFFF",
        theme_color: "#FFFFFF",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: { globPatterns: ["**/*.{js,css,html,svg,png,woff2}"] },
    }),
  ],
  test: {
    projects: [
      { extends: true, test: { name: "logic", environment: "node", include: ["src/**/*.test.ts"] } },
      { extends: true, test: { name: "screens", environment: "jsdom", include: ["src/**/*.test.tsx"], setupFiles: ["src/test/setup.ts"] } },
    ],
  },
});
