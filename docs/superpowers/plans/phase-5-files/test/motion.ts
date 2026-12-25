import { act } from "@testing-library/react";
import { vi } from "vitest";
import { named, noButton, openApp, type Data } from "./openApp";

export const HOME = "วันนี้กินอะไรดี";
export const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
export const notDropping = () => noButton("ข้ามไปดูผล");
// ฐานข้อมูลจำลองใช้ setImmediate จึงแทนเฉพาะตัวจับเวลาของหน้าจอ
export const freezeTime = () => vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
export function reducedMotion(matches: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation((query) => ({ matches: matches && query === "(prefers-reduced-motion: reduce)" }) as MediaQueryList);
}
export async function openFrozen(data: Data = {}) {
  const { db } = await openApp({ menus: named("ก", "ข", "ค", "ง", "จ"), ...data });
  await act(async () => {}); // รอคำตอบเรื่องสิทธิ์เซนเซอร์
  freezeTime();
  return db;
}
