// แท็บที่เปิดครั้งแรกและยังไม่เคยรีเฟรช ไม่มี service worker คุม จึงไม่มี onNeedReload
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { UpdateBar } from "./UpdateBar";

const sw = vi.hoisted(() => ({ waiting: null as EventTarget | null, update: vi.fn(async () => {}) }));
vi.mock("virtual:pwa-register/react", async () => {
  const { useEffect, useState } = await import("react");
  return {
    useRegisterSW: (options: { onRegisteredSW: (url: string, registration: unknown) => void }) => {
      // ของจริงก็รับตัวเลือกแค่ครั้งแรก
      const [{ onRegisteredSW }] = useState(options);
      useEffect(() => onRegisteredSW("sw.js", { waiting: sw.waiting, update: async () => {} }), [onRegisteredSW]);
      return { needRefresh: [true, () => {}], offlineReady: [false, () => {}], updateServiceWorker: sw.update };
    },
  };
});
const reload = vi.fn();
const press = () => userEvent.click(screen.getByRole("button", { name: "อัปเดต" }));

beforeEach(() => {
  sw.waiting = null;
  vi.clearAllMocks();
  vi.stubGlobal("location", { reload });
  Object.defineProperty(navigator, "serviceWorker", { value: { controller: null }, configurable: true });
});
afterEach(() => {
  Reflect.deleteProperty(navigator, "serviceWorker");
});

test("รุ่นใหม่ทำงานแล้ว กดอัปเดตโหลดใหม่เลย", async () => {
  render(<UpdateBar />);
  await press();
  expect(reload).toHaveBeenCalledTimes(1);
});

test("รุ่นใหม่ยังรอแท็บอื่นอยู่ สั่งให้ทำงานก่อนแล้วจึงโหลดใหม่", async () => {
  const waiting = Object.assign(new EventTarget(), { state: "installed" });
  sw.waiting = waiting;
  render(<UpdateBar />);
  await press();
  expect(sw.update).toHaveBeenCalledTimes(1);
  expect(reload).not.toHaveBeenCalled();
  waiting.state = "activating";
  waiting.dispatchEvent(new Event("statechange"));
  expect(reload).not.toHaveBeenCalled();
  waiting.state = "activated";
  waiting.dispatchEvent(new Event("statechange"));
  expect(reload).toHaveBeenCalledTimes(1);
});
