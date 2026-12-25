// src/features/random/drop.test.tsx
import { fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { AppDatabase } from "../../data/db";
import { HOME, openFrozen, reducedMotion, wait } from "../../test/motion";
import { button, named, noButton, NOW, title, type Data } from "../../test/openApp";

let db: AppDatabase;
const open = async (data?: Data) => { db = await openFrozen(data); };
const cup = () => button("แตะกระบอกเซียมซีเพื่อสุ่ม");
beforeEach(() => reducedMotion(false));
afterEach(async () => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  await db.delete();
});

describe("ไม้เซียมซีตก", () => {
  test("กดสุ่มแล้วไม้ตกก่อนขึ้นผล ไม่เกิน 1.5 วินาที", async () => {
    await open();
    fireEvent.click(button("สุ่มให้เลย"));
    wait(500);
    expect(title()).toBe(HOME);
    expect(button("ข้ามไปดูผล").textContent).toBe("แตะเพื่อข้าม");
    wait(1000);
    expect(title()).toBe("ก");
  });
  test.each(["ข้ามไปดูผล", "สุ่มให้เลย"])("แตะ %s ระหว่างไม้ตก ขึ้นผลทันทีและสุ่มครั้งเดียว", async (name) => {
    await open();
    fireEvent.click(cup());
    fireEvent.click(button(name));
    expect(title()).toBe("ก");
    wait(2000);
    expect(title()).toBe("ก");
    expect(button("ขอใหม่ (เหลือ 3)")).toBeTruthy();
  });
  test("ขอใหม่ก็มีไม้ตก และผลเดิมไม่ค้างให้กดระหว่างนั้น", async () => {
    await open();
    fireEvent.click(cup());
    wait(1500);
    fireEvent.click(button("ขอใหม่ (เหลือ 3)"));
    noButton("เอาอันนี้");
    wait(1500);
    expect(title()).toBe("ข");
    expect(document.activeElement?.textContent).toBe("ข");
    expect(button("ขอใหม่ (เหลือ 2)")).toBeTruthy();
  });
  test("ทุกเมนูพักอยู่ก็ยังมีไม้ตกและได้ผล", async () => {
    await open({ menus: named("ก"), history: [{ id: "h", menuId: "id-ก", eatenAt: NOW, label: "ก" }] });
    fireEvent.click(cup());
    wait(1300);
    expect(title()).toBe("ก");
  });
  test("สลับแท็บก่อนไม้ถึงพื้น ไม่เสียสิทธิ์และไม่มีผลโผล่มา", async () => {
    await open();
    fireEvent.click(cup());
    fireEvent.click(button("ตั้งค่า"));
    wait(2000);
    fireEvent.click(button("สุ่ม"));
    expect(title()).toBe(HOME);
  });
  test("เครื่องตั้งลดการเคลื่อนไหว กดแล้วขึ้นผลทันที", async () => {
    reducedMotion(true);
    await open();
    fireEvent.click(button("สุ่มให้เลย"));
    expect(title()).toBe("ก");
  });
});

describe("ลากกระบอก", () => {
  const to = (type: "pointerDown" | "pointerMove" | "pointerUp" | "pointerCancel", x: number, more = {}) =>
    fireEvent[type](screen.getByRole("button", { name: /^(แตะกระบอก|ข้ามไป)/ }), { clientX: x, clientY: 0, isPrimary: true, button: 0, ...more });
  // จังหวะละ 300 ms และต้องลากรวม 3 วินาที
  const swing = (times: number) => { for (let i = 0; i < times; i++) { to("pointerMove", i % 2 ? 0 : 60); wait(300); } };
  // เบราว์เซอร์ส่ง click ตามมาทุกครั้งที่ปล่อย
  const release = () => { to("pointerUp", 0); fireEvent.click(screen.getByRole("button", { name: /^(แตะกระบอก|ข้ามไป)/ }), { detail: 1 }); };

  test.each([false, true])("เขย่าพอแล้วไม้ตกเอง ปล่อยมือไม่ใช่การข้าม (ลดการเคลื่อนไหว: %s)", async (reduced) => {
    reducedMotion(reduced);
    await open();
    to("pointerDown", 0);
    swing(3);
    noButton("ข้ามไปดูผล");
    expect(cup().className).toContain("full");
    expect(Number(cup().style.getPropertyValue("--rise"))).toBeCloseTo(0.2);
    to("pointerMove", 0);
    wait(300);
    swing(7);
    expect(button("ข้ามไปดูผล").className).toContain("shaken");
    release();
    expect(title()).toBe(HOME);
    wait(1500);
    expect(title()).toBe("ก");
  });
  test("กระบอกเอียงตามมือ ปล่อยก่อนถึงกลับที่เดิมและไม่สุ่ม แล้วยังแตะหรือกดแป้นพิมพ์ได้", async () => {
    await open();
    to("pointerDown", 0);
    swing(1);
    expect(cup().style.getPropertyValue("--tilt")).toBe("12deg");
    release();
    expect(cup().style.getPropertyValue("--tilt")).toBe("");
    wait(1500);
    expect(title()).toBe(HOME);
    to("pointerDown", 0);
    swing(1);
    to("pointerUp", 0); // ปล่อยนอกกระบอก ไม่มี click ตามมา
    fireEvent.click(cup(), { detail: 0 });
    expect(button("ข้ามไปดูผล")).toBeTruthy();
  });
  test("นิ้วขยับนิดเดียวยังเป็นการแตะ และการแตะครั้งถัดจากการลากใช้ได้", async () => {
    await open();
    to("pointerDown", 0);
    swing(1);
    to("pointerUp", 0);
    to("pointerDown", 0);
    to("pointerMove", 5);
    release();
    expect(button("ข้ามไปดูผล")).toBeTruthy();
  });
  test.each([["ปุ่มขวา", { button: 2 }], ["นิ้วที่สอง", { isPrimary: false }]])("%s ไม่ใช่การลาก", async (_, more) => {
    await open();
    to("pointerDown", 0, more);
    swing(5);
    noButton("ข้ามไปดูผล");
  });
  test("นิ้วอื่นที่มาโดนระหว่างลาก ไม่ขยับและไม่ปล่อยกระบอก", async () => {
    await open();
    to("pointerDown", 0, { pointerId: 1 });
    to("pointerMove", 60, { pointerId: 1 });
    to("pointerMove", 0, { pointerId: 2, isPrimary: false });
    to("pointerUp", 0, { pointerId: 2, isPrimary: false });
    expect(cup().style.getPropertyValue("--tilt")).toBe("12deg");
  });
  test("ขยับกระบอกนิดเดียวแล้วปล่อย กลับมาตั้งตรง", async () => {
    await open();
    to("pointerDown", 0);
    to("pointerMove", 20);
    expect(cup().className).toBe("stage");
    expect(cup().style.getPropertyValue("--tilt")).toBe("4deg");
    release();
    expect(cup().style.getPropertyValue("--tilt")).toBe("");
  });
  test("ลากไปหน่อยเดียวแล้วปล่อย กระบอกหดกลับทันที", async () => {
    await open();
    to("pointerDown", 0);
    swing(4);
    expect(cup().className).toBe("stage full");
    release();
    expect(cup().className).toBe("stage");
    expect(title()).toBe(HOME);
  });
  test("ระบบยกเลิกการแตะ กระบอกกลับที่เดิม", async () => {
    await open();
    to("pointerDown", 0);
    swing(1);
    to("pointerCancel", 0);
    swing(6);
    expect(cup().style.getPropertyValue("--tilt")).toBe("");
  });
});
