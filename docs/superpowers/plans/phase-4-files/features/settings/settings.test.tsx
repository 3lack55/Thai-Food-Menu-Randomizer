// src/features/settings/settings.test.tsx
import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import type { AppDatabase } from "../../data/db";
import { button, named, noButton, NOW, openApp, title, type Data } from "../../test/openApp";

const DAY = 86_400_000;
let db: AppDatabase;
async function open(data: Data) {
  const app = await openApp(data);
  db = app.db;
  return app.user;
}
afterEach(() => db.delete());

describe("วันพักและประวัติ", () => {
  const history = [
    { id: "old", menuId: "id-ก", eatenAt: NOW - 5 * DAY, label: "ก · เก่า" },
    { id: "new", menuId: "id-ก", eatenAt: NOW - DAY, label: "ก · ใหม่" },
  ];
  test("เปลี่ยนจำนวนวันพัก และลบประวัติ แล้วการพักเปลี่ยนตาม", async () => {
    const user = await open({ menus: named("ก", "ข"), history });
    expect(screen.getByText("พักอยู่ 1")).toBeTruthy();
    await user.click(button("ตั้งค่า"));
    await user.selectOptions(screen.getByRole("combobox", { name: /พักเมนูที่เพิ่งกิน/ }), "ไม่พัก");
    await user.click(button("สุ่ม"));
    await waitFor(() => expect(screen.queryByText(/^พักอยู่/)).toBeNull());
    await user.click(button("ตั้งค่า"));
    await user.selectOptions(screen.getByRole("combobox", { name: /พักเมนูที่เพิ่งกิน/ }), "3 วัน");
    await user.click(button(/^ประวัติ/));
    expect(within(screen.getByRole("list", { name: "มื้อที่บันทึกไว้" })).getAllByRole("listitem").map((item) => item.querySelector("strong")?.textContent))
      .toEqual(["ก · ใหม่", "ก · เก่า"]);
    await user.click(button(/^ลบ ก · ใหม่/));
    await waitFor(() => noButton(/^ลบ ก · ใหม่/));
    await user.click(button("เสร็จ"));
    await user.click(button("สุ่ม"));
    expect(screen.getByText("สุ่มได้ 2 เมนู")).toBeTruthy();
    expect((await db.history.toArray()).map(({ id }) => id)).toEqual(["old"]);
  });
  test("กดเอาอันนี้ผิดแล้วลบจากประวัติ ผลเดิมกลับไปให้เลือกใหม่", async () => {
    const user = await open({ menus: named("ก", "ข") });
    await user.click(button("สุ่มให้เลย"));
    await user.click(button("เอาอันนี้"));
    await screen.findByText(/^บันทึกแล้ว/);
    await user.click(button("ตั้งค่า"));
    await user.click(button(/^ประวัติ/));
    await user.click(button(/^ลบ ก/));
    expect(await screen.findByText(/^ยังไม่มีประวัติ/)).toBeTruthy();
    await user.click(button("เสร็จ"));
    await user.click(button("สุ่ม"));
    expect(title()).toBe("ก");
    expect(screen.queryByText(/^บันทึกแล้ว/)).toBeNull();
    expect(button("ขอใหม่ (เหลือ 3)")).toBeTruthy();
  });
});
