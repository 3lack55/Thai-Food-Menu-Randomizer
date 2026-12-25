// src/features/install/install.test.tsx
import { screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import type { AppDatabase } from "../../data/db";
import { button, openApp, title } from "../../test/openApp";

let db: AppDatabase;
const INSTALL = "ติดตั้งลงหน้าจอโฮมก่อน";
const WELCOME = "มีอะไรที่แพ้หรือไม่ชอบไหม";
const open = async (standalone: boolean | undefined, onboarded = false) => {
  if (standalone !== undefined) Object.defineProperty(navigator, "standalone", { value: standalone, configurable: true });
  const app = await openApp({ settings: { onboarded } });
  db = app.db;
  return app.user;
};
afterEach(async () => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, "standalone");
  await db.delete();
});

test("Safari บน iPhone แนะนำให้ติดตั้งก่อนถามเรื่องอาหาร และเลือกใช้ต่อได้", async () => {
  const user = await open(false);
  expect(title()).toBe(INSTALL);
  await user.click(button("ใช้ในเบราว์เซอร์ต่อ"));
  expect(title()).toBe(WELCOME);
});
test.each([["เปิดจากไอคอนบน iPhone", true], ["เครื่องอื่น", undefined]])("%s ไม่ต้องแนะนำ", async (_, standalone) => {
  await open(standalone);
  expect(title()).toBe(WELCOME);
});
test("เลือกสีของไอคอนได้ก่อนติดตั้ง และยังอยู่หน้าเดิม", async () => {
  const user = await open(false);
  await user.click(screen.getByRole("radio", { name: "นมเย็น" }));
  await waitFor(() => expect(document.documentElement.dataset.theme).toBe("pink"));
  expect(title()).toBe(INSTALL);
});
test.each([
  ["iPhone ที่ติดตั้งแล้ว", true, false, /^ไอคอนบน iPhone/],
  ["เครื่องอื่นที่ติดตั้งแล้ว", undefined, true, /^ไอคอนบนหน้าจอหลัก/],
  ["Safari", false, false, null],
  ["เบราว์เซอร์อื่น", undefined, false, null],
])("%s บอกวิธีเปลี่ยนไอคอนในตั้งค่าเฉพาะที่ใช้ได้", async (_, standalone, installed, note) => {
  vi.spyOn(window, "matchMedia").mockImplementation((query) => ({ matches: installed && query === "(display-mode: standalone)" }) as MediaQueryList);
  const user = await open(standalone, true);
  await user.click(button("ตั้งค่า"));
  if (note) expect(screen.getByText(note)).toBeTruthy();
  else expect(screen.queryByText(/^ไอคอนบน/)).toBeNull();
});
test("ตั้งค่าใน Safari ไปแล้ว ไม่ขวางทุกครั้งที่เปิด", async () => {
  await open(false, true);
  expect(title()).toBe("วันนี้กินอะไรดี");
});
