// src/features/install/prompt.test.tsx
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { button, named, noButton, openApp } from "../../test/openApp";
import { InstallBar } from "./InstallBar";
import { listenForInstall } from "./prompt";

const INSTALL = "ติดตั้งเป็นแอปในเครื่อง";
// เบราว์เซอร์บอกว่าติดตั้งได้ คืนจำนวนครั้งที่แอปขอ และ event ที่ส่ง
function offer(answer = () => Promise.resolve()) {
  let asked = 0;
  const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), { prompt: () => { asked += 1; return answer(); } });
  act(() => { window.dispatchEvent(event); });
  return { event, asked: () => asked };
}
const installed = () => act(() => { window.dispatchEvent(new Event("appinstalled")); });

beforeAll(listenForInstall);
beforeEach(() => localStorage.clear());
afterEach(() => {
  installed();
  vi.restoreAllMocks();
});

test("แถบชวนขึ้นเมื่อติดตั้งได้ กดแล้วขอติดตั้งครั้งเดียว", async () => {
  render(<InstallBar />);
  noButton("ติดตั้ง");
  const { event, asked } = offer();
  expect(event.defaultPrevented).toBe(true);
  await userEvent.click(button("ติดตั้ง"));
  expect(asked()).toBe(1);
  noButton("ติดตั้ง");
});
test("ติดตั้งจากเมนูของเบราว์เซอร์แล้ว แถบหายไป", () => {
  render(<InstallBar />);
  offer();
  installed();
  noButton("ติดตั้ง");
});
test("ไว้ก่อนแล้วไม่ชวนอีก แต่ยังติดตั้งได้จากตั้งค่า", async () => {
  const bar = render(<InstallBar />);
  offer();
  await userEvent.click(button("ไว้ก่อน"));
  bar.unmount();
  render(<InstallBar />);
  noButton("ติดตั้ง");
  const { db, user } = await openApp({ menus: named("ก") });
  await user.click(button("ตั้งค่า"));
  const { asked } = offer();
  await user.click(button(INSTALL));
  expect(asked()).toBe(1);
  noButton(INSTALL);
  await db.delete();
});
test("เบราว์เซอร์ปฏิเสธคำขอหรือไม่ให้จำค่า แอปไม่ล้ม", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("ปิดไว้", "SecurityError"); });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("ปิดไว้", "SecurityError"); });
  render(<InstallBar />);
  offer(() => Promise.reject(new DOMException("ไม่ได้", "NotAllowedError")));
  await userEvent.click(button("ติดตั้ง"));
  offer();
  await userEvent.click(button("ไว้ก่อน"));
  noButton("ติดตั้ง");
});
test("Safari บน iPhone ที่ใช้อยู่แล้ว เปิดวิธีติดตั้งจากตั้งค่าได้", async () => {
  Object.defineProperty(navigator, "standalone", { value: false, configurable: true });
  const { db, user } = await openApp({ menus: named("ก") });
  await user.click(button("ตั้งค่า"));
  await user.click(button(INSTALL));
  const sheet = screen.getByRole("dialog", { name: "ติดตั้งลงหน้าจอโฮม" });
  expect(screen.getAllByRole<HTMLInputElement>("radio", { name: "ใบเตย" }).map(({ checked }) => checked)).toEqual([true, true]);
  expect(sheet.textContent).toContain("ไฟล์สำรอง");
  expect(sheet.textContent).toContain("แตะปุ่มแชร์ของ Safari");
  Reflect.deleteProperty(navigator, "standalone");
  await db.delete();
});
