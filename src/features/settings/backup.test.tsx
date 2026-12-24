// src/features/settings/backup.test.tsx
import "fake-indexeddb/auto";
import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { createBackup } from "../../data/backup";
import type { AppDatabase } from "../../data/db";
import { button, named, openApp, title, type Data } from "../../test/openApp";
import * as download from "./downloadText";

let db: AppDatabase;
async function open(data: Data) {
  const app = await openApp(data);
  db = app.db;
  return app.user;
}
afterEach(async () => {
  vi.restoreAllMocks();
  await db.delete();
});

describe("สำรองและกู้คืน", () => {
  const backupFile = (text: string) => new File([text], "backup.json", { type: "application/json" });
  const choose = () => screen.getByLabelText<HTMLInputElement>("กู้คืนจากไฟล์");

  test("เตือนเรื่องข้อมูลอาหารก่อน แล้วจึงบันทึกไฟล์", async () => {
    const saved = vi.spyOn(download, "downloadText").mockImplementation(() => {});
    const user = await open({ menus: named("ก") });
    await user.click(button("ตั้งค่า"));
    await user.click(button("บันทึกไฟล์สำรอง"));
    expect(within(screen.getByRole("dialog")).getByText(/มีรายการอาหารที่คุณแพ้หรือไม่ชอบอยู่ด้วย/)).toBeTruthy();
    expect(saved).not.toHaveBeenCalled();
    await user.click(button("บันทึกไฟล์"));
    await waitFor(() => expect(saved).toHaveBeenCalledWith("thai-menu-backup-2026-01-15.json", expect.any(String)));
    expect(saved.mock.calls[0]![1]).toBe(await createBackup(db));
  });
  test("กู้คืนต้องยืนยันก่อน แล้วข้อมูลเปลี่ยนและรอบที่ค้างอยู่ถูกล้าง", async () => {
    const user = await open({ menus: named("ก", "ข") });
    const text = await createBackup(db);
    await db.menus.update("id-ข", { name: "ชื่อที่แก้ทีหลัง" });
    await user.click(button("ข้าว"));
    await user.click(button("สุ่มให้เลย"));
    expect(title()).toBe("ก");
    await user.click(button("ตั้งค่า"));
    await user.upload(choose(), backupFile(text));
    const ask = await screen.findByRole("dialog", { name: "แทนที่ข้อมูลในเครื่องนี้ไหม" });
    expect(within(ask).getByText(/^ไฟล์มี 2 เมนู 0 ชุด และประวัติ 0 มื้อ/)).toBeTruthy();
    expect((await db.menus.get("id-ข"))?.name).toBe("ชื่อที่แก้ทีหลัง");
    await user.click(within(ask).getByRole("button", { name: "แทนที่" }));
    expect((await screen.findByRole("status")).textContent).toBe("กู้คืนข้อมูลแล้ว");
    expect((await db.menus.get("id-ข"))?.name).toBe("ข");
    await user.click(button("สุ่ม"));
    expect(title()).toBe("วันนี้กินอะไรดี");
    expect(button("ข้าว").getAttribute("aria-pressed")).toBe("false");
  });
  test("กู้คืนไม่สำเร็จ ไม่บอกว่ากู้แล้ว ข้อความของไฟล์ก่อนหน้าหายไป และข้อมูลเดิมยังอยู่", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const user = await open({ menus: named("ก") });
    const text = await createBackup(db);
    await user.click(button("ตั้งค่า"));
    await user.upload(choose(), backupFile("{}"));
    await screen.findByRole("status");
    await user.upload(choose(), backupFile(text));
    await screen.findByRole("dialog");
    expect(screen.queryByRole("status")).toBeNull();
    vi.spyOn(db.menus, "bulkAdd").mockImplementationOnce(() => { throw new Error("เต็ม"); });
    await user.click(button("แทนที่"));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByRole("status")).toBeNull();
    expect((await db.menus.toArray()).map(({ name }) => name)).toEqual(["ก"]);
  });
  test("อ่านไฟล์ไม่ได้ บอกผู้ใช้", async () => {
    const user = await open({ menus: named("ก") });
    await user.click(button("ตั้งค่า"));
    const file = backupFile("{}");
    file.text = () => Promise.reject(new Error("อ่านไม่ได้"));
    await user.upload(choose(), file);
    expect((await screen.findByRole("status")).textContent).toMatch(/^ไฟล์นี้ไม่ใช่ไฟล์สำรองของแอป/);
  });
  test.each([
    ["ไฟล์อื่น", "{}", /^ไฟล์นี้ไม่ใช่ไฟล์สำรองของแอป/],
    ["ไฟล์จากรุ่นใหม่กว่า", JSON.stringify({ app: "thai-food-menu-randomizer", formatVersion: 99, data: {} }), /^ไฟล์นี้มาจากแอปรุ่นใหม่กว่า/],
  ])("%s ไม่ถามให้แทนที่และข้อมูลเดิมยังอยู่ เลือกไฟล์เดิมซ้ำได้", async (_, text, message) => {
    const user = await open({ menus: named("ก") });
    await user.click(button("ตั้งค่า"));
    await user.upload(choose(), backupFile(text));
    expect((await screen.findByRole("status")).textContent).toMatch(message);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(choose().value).toBe("");
    expect((await db.menus.toArray()).map(({ name }) => name)).toEqual(["ก"]);
  });
});
