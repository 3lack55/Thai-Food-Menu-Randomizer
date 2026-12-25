// src/features/random/motion.test.tsx
import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { AppDatabase } from "../../data/db";
import { freezeTime, HOME, notDropping, openFrozen, reducedMotion, wait } from "../../test/motion";
import { button, named, noButton, title, type Data } from "../../test/openApp";

let db: AppDatabase;
const open = async (data?: Data) => { db = await openFrozen(data); };
// ค่าจากเซนเซอร์ เขย่า 4 รอบต่อวินาที หรือถือนิ่ง
function sense(ms: number, force: number) {
  for (let at = 0; at < ms; at += 16) {
    const event = Object.assign(new Event("devicemotion"), {
      accelerationIncludingGravity: { x: force * Math.sin((2 * Math.PI * 4 * at) / 1000), y: 5, z: 8.4 },
    });
    act(() => { window.dispatchEvent(event); vi.advanceTimersByTime(16); });
  }
}
const hold = (ms: number) => sense(ms, 0);
// rng เป็น 0 จึงต้องเขย่า 3 วินาที เขย่านานพอให้ไม้หลุด แต่ยังไม่ถึงพื้น
const shake = (ms = 3200) => sense(ms, 20);
const full = () => document.querySelector(".stage.full");
const cupStyle = (name: string) => document.querySelector<HTMLElement>(".stage")!.style.getPropertyValue(name);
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
  test("กระบอกขยายเต็มจอและไม้โผล่ขึ้นตามที่เขย่า ครบแล้วจึงตก", async () => {
    await open();
    expect(full()).toBeNull();
    shake(700);
    expect(full()).toBeTruthy();
    expect(screen.getByText("เขย่าต่อไปจนไม้ตก")).toBeTruthy();
    notDropping();
    const early = Number(cupStyle("--rise"));
    expect(early).toBeGreaterThan(0);
    shake(1900);
    expect(Number(cupStyle("--rise"))).toBeGreaterThan(early);
    notDropping();
    shake(600);
    expect(button("ข้ามไปดูผล").className).toContain("shaken");
    wait(800);
    expect(title()).toBe("ก");
    expect(full()).toBeNull();
  });
  test("เวลาที่ต้องเขย่าสุ่มใหม่ทุกครั้งที่เริ่ม และไม่เปลี่ยนระหว่างเขย่า", async () => {
    const rolls = [0.999, 0];
    const rng = vi.fn(() => rolls.shift() ?? 0);
    await open({ rng });
    shake(4600);
    notDropping();
    expect(rng).toHaveBeenCalledTimes(1);
    hold(1600);
    expect(full()).toBeNull();
    shake(3200);
    expect(button("ข้ามไปดูผล")).toBeTruthy();
    expect(rng).toHaveBeenCalledTimes(2);
  });
  test("เลิกเขย่ากลางทาง กระบอกหยุด หดกลับ และไม่มีผล เขย่าใหม่ต้องเริ่มนับใหม่", async () => {
    await open();
    shake(2000);
    expect(cupStyle("--tilt")).not.toBe("");
    hold(1000);
    expect(full()).toBeTruthy(); // ยังรอให้เขย่าต่อ
    expect(Math.abs(parseFloat(cupStyle("--tilt")))).toBeLessThan(1);
    hold(600);
    expect(full()).toBeNull();
    expect(cupStyle("--tilt")).toBe("");
    expect(title()).toBe(HOME);
    shake(2000);
    notDropping();
    hold(3000);
    expect(title()).toBe(HOME);
  });
  test("กระแทกครั้งเดียว กระบอกไม่ขยาย", async () => {
    await open();
    shake(100);
    expect(full()).toBeNull();
  });
  test("เขย่าค้างหลังขึ้นผล ช่วงพักไม่ถูกนับไปรวมกับการขอใหม่", async () => {
    await open();
    fireEvent.click(button("สุ่มให้เลย"));
    wait(1300);
    shake(4700);
    expect(full()).toBeTruthy();
    notDropping();
  });
  test("เซนเซอร์หยุดส่งค่ากลางทาง กระบอกไม่ค้างเต็มจอ", async () => {
    await open();
    shake(700);
    wait(1300);
    expect(full()).toBeNull();
  });
  test("เขย่าขอใหม่แล้วเลิกกลางทาง ผลเดิมกลับมาและไม่เสียสิทธิ์", async () => {
    await open();
    fireEvent.click(button("สุ่มให้เลย"));
    wait(3400);
    shake(700);
    expect(full()).toBeTruthy();
    noButton("เอาอันนี้");
    hold(1600);
    expect(title()).toBe("ก");
    expect(button("ขอใหม่ (เหลือ 3)")).toBeTruthy();
  });
  test("แตะระหว่างเขย่า ไม้ตกให้เลย", async () => {
    await open();
    shake(700);
    fireEvent.click(button("แตะกระบอกเซียมซีเพื่อสุ่ม"));
    wait(1300);
    expect(title()).toBe("ก");
  });
  test("ตั้งลดการเคลื่อนไหวไว้ เขย่าได้แต่กระบอกไม่แกว่งตาม", async () => {
    reducedMotion(true);
    await open();
    shake(700);
    expect(full()).toBeTruthy();
    expect(cupStyle("--tilt")).toBe("");
    shake(2500);
    wait(800);
    expect(title()).toBe("ก");
  });
  test("ได้ผล แล้วเขย่าต่อเป็นการขอใหม่จนครบ 3 ครั้ง เว้นอย่างน้อย 2 วินาทีหลังขึ้นผล", async () => {
    await open();
    shake();
    wait(1300);
    expect(title()).toBe("ก");
    wait(500);
    shake(600); // ยังไม่ครบ 2 วินาที
    expect(full()).toBeNull();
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
