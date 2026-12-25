// เปิดแผ่นระหว่างไม้ตก
import { fireEvent } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { HOME, openFrozen, reducedMotion, wait } from "../../test/motion";
import { button, noButton, title } from "../../test/openApp";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test("ไม้ถึงพื้นตอนเปิดแผ่นอยู่ ถือว่ายังไม่ได้สุ่ม และปิดแผ่นแล้วสุ่มต่อได้", async () => {
  reducedMotion(false);
  const db = await openFrozen();
  fireEvent.click(button("สุ่มให้เลย"));
  fireEvent.click(button("จากทุกเมนู"));
  wait(1500);
  expect(title()).toBe(HOME);
  fireEvent.click(button("เสร็จ"));
  noButton("ข้ามไปดูผล");
  fireEvent.click(button("สุ่มให้เลย"));
  wait(1300);
  expect(title()).toBe("ก");
  expect(button("ขอใหม่ (เหลือ 3)")).toBeTruthy();
  await db.delete();
});
