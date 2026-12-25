// src/features/install/install.test.tsx
import { afterEach, expect, test } from "vitest";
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
test("ตั้งค่าใน Safari ไปแล้ว ไม่ขวางทุกครั้งที่เปิด", async () => {
  await open(false, true);
  expect(title()).toBe("วันนี้กินอะไรดี");
});
