// src/features/update/update.test.tsx
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { UpdateBar } from "./UpdateBar";

type Options = { onNeedReload: () => void; onRegisteredSW: (url: string, registration?: ServiceWorkerRegistration) => void };
const sw = vi.hoisted(() => ({ ready: true, options: null as unknown, update: vi.fn(async () => {}) }));
vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: (options: unknown) => {
    sw.options = options;
    return { needRefresh: [sw.ready, () => {}], offlineReady: [false, () => {}], updateServiceWorker: sw.update };
  },
}));
const options = () => sw.options as Options;
const reload = vi.fn();
beforeEach(() => {
  sw.ready = true;
  vi.clearAllMocks();
  vi.stubGlobal("location", { reload });
});

test("ยังไม่มีรุ่นใหม่ ไม่แสดงอะไร", () => {
  sw.ready = false;
  render(<UpdateBar />);
  expect(screen.queryByRole("status")).toBeNull();
});
test("มีรุ่นใหม่ รอให้ผู้ใช้กดก่อนจึงโหลดใหม่", async () => {
  render(<UpdateBar />);
  expect(screen.getByRole("status").textContent).toContain("มีแอปรุ่นใหม่");
  expect(sw.update).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "อัปเดต" }));
  expect(sw.update).toHaveBeenCalledTimes(1);
  expect(reload).not.toHaveBeenCalled();
  options().onNeedReload();
  expect(reload).toHaveBeenCalledTimes(1);
});
test("แท็บอื่นกดอัปเดต แท็บนี้ไม่รีเฟรชเอง แต่กดแล้วได้รุ่นใหม่", async () => {
  render(<UpdateBar />);
  options().onNeedReload();
  expect(reload).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "อัปเดต" }));
  expect(reload).toHaveBeenCalledTimes(1);
});
test("กลับมาที่แอปแล้วตรวจรุ่นใหม่ ออฟไลน์อยู่ก็ไม่ฟ้อง", async () => {
  // ไม่ใช้ vi.fn เพราะมันรับ error แทน จนเทสต์ไม่เห็นว่าแอปลืมรับ
  let checks = 0;
  const update = () => { checks += 1; return Promise.reject(new TypeError("ออฟไลน์")); };
  const { unmount } = render(<UpdateBar />);
  act(() => options().onRegisteredSW("sw.js", { update } as unknown as ServiceWorkerRegistration));
  const show = (state: string) => {
    Object.defineProperty(document, "visibilityState", { value: state, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  };
  show("hidden");
  expect(checks).toBe(0);
  show("visible");
  expect(checks).toBe(1);
  unmount();
  show("visible");
  expect(checks).toBe(1);
});
