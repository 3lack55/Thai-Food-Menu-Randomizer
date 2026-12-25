// src/features/random/motion.test.tsx
import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { AppDatabase } from "../../data/db";
import { freezeTime, HOME, notDropping, openFrozen, reducedMotion, wait } from "../../test/motion";
import { button, named, noButton, title, type Data } from "../../test/openApp";

let db: AppDatabase;
const open = async (data?: Data) => { db = await openFrozen(data); };
// ค่าจากเซนเซอร์ของการเขย่าหนึ่งครั้งที่แรงพอ
function shake() {
  for (let i = 0; i < 40; i++) {
    const event = Object.assign(new Event("devicemotion"), {
      accelerationIncludingGravity: { x: 20 * Math.sin((2 * Math.PI * 4 * i * 16) / 1000), y: 5, z: 8.4 },
    });
    act(() => { window.dispatchEvent(event); vi.advanceTimersByTime(16); });
  }
}
function requestPermission(answer: () => Promise<string>) {
  vi.stubGlobal("DeviceMotionEvent", { requestPermission: answer });
}
// iPhone ยอมให้ถามเฉพาะระหว่างที่ผู้ใช้แตะ คืนจำนวนครั้งที่ถามจากการแตะ
function iphone(answer = "granted") {
  let asked = 0;
  requestPermission(async () => {
    if (window.event?.type !== "click") throw new DOMException("ต้องแตะก่อน", "NotAllowedError");
    asked += 1;
    return answer;
  });
  return () => asked;
}

beforeEach(() => {
  vi.stubGlobal("DeviceMotionEvent", class {});
  reducedMotion(false);
});
afterEach(async () => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  await db.delete();
});

describe("เขย่าเครื่อง", () => {
  test("ได้ผล แล้วเขย่าต่อเป็นการขอใหม่จนครบ 3 ครั้ง เว้นอย่างน้อย 2 วินาทีหลังขึ้นผล", async () => {
    await open();
    shake();
    wait(1300);
    expect(title()).toBe("ก");
    wait(1200);
    shake();
    notDropping();
    for (const name of ["ข", "ค", "ง"]) {
      wait(2000);
      shake();
      wait(1300);
      expect(title()).toBe(name);
    }
    wait(2000);
    shake();
    notDropping();
    expect(title()).toBe("ง");
  });
  test("ไม่มีเมนูอื่นเหลือ เขย่าแล้วไม่ทำอะไร", async () => {
    await open({ menus: named("ก") });
    shake();
    wait(3300);
    shake();
    notDropping();
    expect(title()).toBe("ก");
  });
  test("เปิดแผ่นอยู่ อยู่แท็บอื่น หรือปิดไว้ในตั้งค่า เขย่าแล้วไม่สุ่ม", async () => {
    await open();
    fireEvent.click(button("จากทุกเมนู"));
    shake();
    expect(document.querySelector(".dropping")).toBeNull();
    wait(1500);
    expect(title()).toBe(HOME);
    fireEvent.click(button("เสร็จ"));
    fireEvent.click(button("ตั้งค่า"));
    const read = vi.fn(() => null);
    window.dispatchEvent(Object.defineProperty(new Event("devicemotion"), "accelerationIncludingGravity", { get: read }));
    expect(read).not.toHaveBeenCalled(); // ออกจากหน้าสุ่มแล้วต้องเลิกฟังเซนเซอร์
    vi.useRealTimers();
    fireEvent.click(screen.getByRole("checkbox", { name: "เขย่าเครื่องเพื่อสุ่ม" }));
    await waitFor(async () => expect((await db.settings.get("settings"))?.shakeEnabled).toBe(false));
    await waitFor(() => expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "เขย่าเครื่องเพื่อสุ่ม" }).checked).toBe(false));
    freezeTime();
    fireEvent.click(button("สุ่ม"));
    shake();
    wait(1500);
    expect(title()).toBe(HOME);
  });
  test("กำลังบันทึกหรือบันทึกแล้ว เขย่าไม่เปลี่ยนผล", async () => {
    await open();
    fireEvent.click(button("สุ่มให้เลย"));
    wait(1300);
    wait(2000);
    let finish = () => {};
    vi.spyOn(db.history, "add").mockReturnValueOnce(new Promise<void>((resolve) => { finish = resolve; }) as never);
    fireEvent.click(button("เอาอันนี้"));
    shake();
    notDropping();
    await act(async () => finish());
    expect(screen.getByRole("status").textContent).toMatch(/^บันทึกแล้ว/);
    shake();
    notDropping();
    expect(title()).toBe("ก");
  });
  test("คอมพิวเตอร์ส่งค่าว่างมา ไม่ชวนให้เขย่า", async () => {
    await open();
    act(() => { window.dispatchEvent(Object.assign(new Event("devicemotion"), { accelerationIncludingGravity: { x: null, y: null, z: null } })); });
    expect(screen.queryByText(/^เขย่าเครื่อง/)).toBeNull();
    shake();
    wait(1300);
    fireEvent.click(button("เริ่มใหม่"));
    expect(screen.getByText("เขย่าเครื่อง หรือแตะกระบอก")).toBeTruthy();
  });
});

describe("สิทธิ์ใช้เซนเซอร์", () => {
  test("Chrome อนุญาตโดยไม่ต้องแตะ ไม่มีปุ่มขอ และเขย่าได้เลย", async () => {
    requestPermission(async () => "granted");
    await open();
    noButton("เปิดการเขย่า");
    shake();
    wait(1300);
    expect(title()).toBe("ก");
  });
  test("iPhone ต้องแตะเปิดก่อน แล้วสลับแท็บไม่ต้องเปิดใหม่", async () => {
    const asked = iphone();
    await open();
    shake();
    wait(1500);
    expect(title()).toBe(HOME);
    await act(async () => { fireEvent.click(button("เปิดการเขย่า")); });
    noButton("เปิดการเขย่า");
    shake();
    wait(1300);
    expect(title()).toBe("ก");
    fireEvent.click(button("เมนู"));
    fireEvent.click(button("สุ่ม"));
    wait(2000);
    shake();
    wait(1300);
    expect(title()).toBe("ข");
    expect(asked()).toBe(1);
  });
  test("ปฏิเสธแล้วปุ่มสุ่มยังใช้ได้ และหน้าตั้งค่าบอกวิธีเปลี่ยนใจ", async () => {
    iphone("denied");
    await open();
    await act(async () => { fireEvent.click(button("เปิดการเขย่า")); });
    noButton("เปิดการเขย่า");
    fireEvent.click(button("สุ่มให้เลย"));
    wait(1300);
    expect(title()).toBe("ก");
    fireEvent.click(button("ตั้งค่า"));
    expect(screen.getByRole("status").textContent).toMatch(/ปิดแอปแล้วเปิดใหม่/);
    vi.useRealTimers();
    fireEvent.click(screen.getByRole("checkbox", { name: "เขย่าเครื่องเพื่อสุ่ม" }));
    await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
  });
  test("ปิดการเขย่าไว้ ไม่ชวนเปิดในหน้าสุ่ม เปิดในตั้งค่าแล้วขอสิทธิ์ให้เลย", async () => {
    const asked = iphone();
    await open({ settings: { shakeEnabled: false } });
    noButton("เปิดการเขย่า");
    fireEvent.click(button("ตั้งค่า"));
    expect(screen.queryByRole("status")).toBeNull();
    await act(async () => { fireEvent.click(screen.getByRole("checkbox", { name: "เขย่าเครื่องเพื่อสุ่ม" })); });
    expect(asked()).toBe(1);
  });
  test("ปิดการเขย่าไม่ถามสิทธิ์ และไม่ชวนเปิดเมื่อไม่มีเมนูให้สุ่ม", async () => {
    const asked = iphone();
    await open({ menus: [] });
    noButton("เปิดการเขย่า");
    fireEvent.click(button("ตั้งค่า"));
    await act(async () => { fireEvent.click(screen.getByRole("checkbox", { name: "เขย่าเครื่องเพื่อสุ่ม" })); });
    expect(asked()).toBe(0);
  });
  test("เบราว์เซอร์ตอบว่าต้องถามก่อน แสดงปุ่มขอ", async () => {
    requestPermission(async () => "prompt");
    await open();
    expect(button("เปิดการเขย่า")).toBeTruthy();
  });
  test("เครื่องที่ไม่มีเซนเซอร์ ไม่มีปุ่มขอ", async () => {
    vi.stubGlobal("DeviceMotionEvent", undefined);
    await open();
    noButton("เปิดการเขย่า");
  });
});
