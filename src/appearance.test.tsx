// สีและโหมดมืดในหน้าจริง
import { readFileSync } from "node:fs";
import { screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { AppDatabase } from "./data/db";
import { button, named, openApp, type Data } from "./test/openApp";

const page = new DOMParser().parseFromString(readFileSync("index.html", "utf8"), "text/html");
const root = document.documentElement;
const links = () => [...document.querySelectorAll("link[data-themed]")].map((link) => link.getAttribute("href"));
const PANDAN = ["/icons/pandan.svg", "/icons/pandan-apple-180.png", "/manifest-pandan.webmanifest"];
const TEA = ["/icons/tea.svg", "/icons/tea-apple-180.png", "/manifest-tea.webmanifest"];
let db: AppDatabase;
const open = async (data?: Data) => {
  const app = await openApp({ menus: named("ก"), ...data });
  db = app.db;
  // แอปตั้งสีหลังวาดหน้าแล้ว หัวข้อจึงขึ้นก่อนได้
  await waitFor(() => expect(root.dataset.mode).toBeDefined());
  return app.user;
};
// สคริปต์ใน <head> ทำงานก่อนแอป
const reload = () => {
  document.head.innerHTML = page.head.innerHTML;
  delete root.dataset.theme;
  delete root.dataset.mode;
  new Function(page.querySelector("script:not([src])")!.textContent)();
};

beforeEach(() => {
  localStorage.clear();
  reload();
});
afterEach(async () => {
  vi.restoreAllMocks();
  document.head.innerHTML = "";
  await db.delete();
});

test("เริ่มเป็นโหมดสว่าง เปิดโหมดมืดในตั้งค่าแล้วเปลี่ยนทันที และจำไว้", async () => {
  const user = await open();
  expect(root.dataset.mode).toBe("light");
  await user.click(button("ตั้งค่า"));
  await user.click(screen.getByRole("checkbox", { name: "โหมดมืด" }));
  await waitFor(() => expect(root.dataset.mode).toBe("dark"));
  expect((await db.settings.get("settings"))?.darkMode).toBe(true);
  await user.click(screen.getByRole("checkbox", { name: "โหมดมืด" }));
  await waitFor(() => expect(root.dataset.mode).toBe("light"));
});
test("เลือกสีแล้วไอคอนกับ manifest เปลี่ยนตาม และเปิดครั้งหน้าใช้สีนั้นก่อนแอปโหลด", async () => {
  const user = await open({ settings: { darkMode: true } });
  expect(links()).toEqual(PANDAN);
  await user.click(button("ตั้งค่า"));
  await user.click(screen.getByRole("radio", { name: "ชาไทย" }));
  await waitFor(() => expect(links()).toEqual(TEA));
  reload();
  expect(links()).toEqual(TEA);
  expect(root.dataset).toMatchObject({ theme: "tea", mode: "dark" });
});
test("เบราว์เซอร์ไม่ให้จำค่า แอปยังเปิดได้และเปลี่ยนสีได้", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("เต็ม", "QuotaExceededError"); });
  await open({ settings: { theme: "tea" } });
  expect(links()).toEqual(TEA);
});
