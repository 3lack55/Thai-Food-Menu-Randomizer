// src/features/exclusions/exclusions.test.tsx
import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import type { AppDatabase } from "../../data/db";
import { allergy, dislike, makeMenu } from "../../domain/testFixtures";
import { button, named, noButton, openApp, title, type Data } from "../../test/openApp";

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
const exclusions = async () => (await db.settings.get("settings"))!.exclusions;
const level = (name: string, label: string) => within(screen.getByRole("group", { name })).getByRole("button", { name: label });
const isOn = (name: string, label: string) => level(name, label).getAttribute("aria-pressed") === "true";

describe("เปิดครั้งแรก", () => {
  test("ข้ามได้ แล้วไม่ถามอีก", async () => {
    const user = await open({ menus: named("ก"), settings: { onboarded: false } });
    expect(title()).toBe("มีอะไรที่แพ้หรือไม่ชอบไหม");
    noButton("สุ่มให้เลย");
    await user.click(button("ข้ามไปก่อน"));
    await user.click(await screen.findByRole("button", { name: "สุ่มให้เลย" }));
    expect(title()).toBe("ก");
    expect(await db.settings.get("settings")).toMatchObject({ onboarded: true, exclusions: [] });
  });
  test("ค่าที่เลือกมีผลกับการสุ่มทันที", async () => {
    const user = await open({ menus: [makeMenu({ id: "a", name: "มีไข่", contains: ["egg"] }), ...named("ข")], settings: { onboarded: false } });
    await user.click(level("ไข่", "ไม่ชอบ"));
    await user.click(await screen.findByRole("button", { name: "เริ่มใช้แอป" }));
    await screen.findByText(/^สุ่มได้ 1 เมนู/);
    await user.click(button("สุ่มให้เลย"));
    expect(title()).toBe("ข");
  });
  test("บันทึกไม่ได้ บอกผู้ใช้และยังอยู่หน้าเดิม", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const user = await open({ settings: { onboarded: false } });
    vi.spyOn(db.settings, "update").mockRejectedValueOnce(new Error("เต็ม"));
    await user.click(button("ข้ามไปก่อน"));
    expect((await screen.findByRole("alert")).textContent).toBe("บันทึกไม่สำเร็จ ลองกดอีกครั้ง");
    await user.click(button("ข้ามไปก่อน"));
    await waitFor(() => expect(title()).toBe("วันนี้กินอะไรดี"));
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("ไม่กินสิ่งนี้", () => {
  const openEditor = async (data: Data) => {
    const user = await open(data);
    await user.click(button("ตั้งค่า"));
    await user.click(button(/^ไม่กินสิ่งนี้/));
    return user;
  };
  test("แพ้กุ้ง เห็นเครื่องปรุงที่จะถูกตัด ปลดกะปิได้ และเลือกให้สุ่มเจอพร้อมคำเตือนได้", async () => {
    const menus = [
      makeMenu({ id: "a", name: "ใส่กะปิ", contains: ["shrimp_paste"] }),
      makeMenu({ id: "b", name: "บางร้านใส่กุ้ง", mayContain: ["shrimp"] }),
    ];
    const user = await openEditor({ menus });
    expect(screen.getByText("แท็กส่วนผสมอิงสูตรทั่วไป ถ้าแพ้อาหารให้ถามร้านทุกครั้ง")).toBeTruthy();
    await user.click(level("กุ้ง", "แพ้"));
    const paste = await screen.findByRole<HTMLInputElement>("checkbox", { name: "ตัดกะปิด้วย" });
    expect(paste.checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>("radio", { name: /^ตัดออกก่อน/ }).checked).toBe(true);
    expect(screen.queryByText(/ปนเปื้อน/)).toBeNull();
    await user.click(paste);
    await waitFor(() => expect(paste.checked).toBe(false));
    await user.click(screen.getByRole("radio", { name: "ให้สุ่มเจอ พร้อมคำเตือน" }));
    expect(await screen.findByText(/ปนเปื้อนจากอุปกรณ์เดียวกัน/)).toBeTruthy();
    expect(await exclusions()).toEqual([allergy("shrimp", { allowedSeasonings: ["shrimp_paste"], onMayContain: "ask" })]);
    await user.click(button("เสร็จ"));
    expect(button(/^ไม่กินสิ่งนี้/).textContent).toContain("1 อย่าง");
    await user.click(button("สุ่ม"));
    expect(screen.getByText(/^สุ่มได้ 2 เมนู/)).toBeTruthy();
    noButton(/^ตัดออก/);
  });
  test("ไม่ชอบไม่มีรายละเอียดเพิ่ม และแตะซ้ำคือเอาออก", async () => {
    const user = await openEditor({ settings: { exclusions: [allergy("shrimp")] } });
    await user.click(level("กุ้ง", "ไม่ชอบ"));
    await waitFor(() => expect(within(screen.getByRole("dialog")).queryByRole("checkbox")).toBeNull());
    expect(screen.queryByRole("radio", { name: /^ตัดออกก่อน/ })).toBeNull();
    await user.click(level("กุ้ง", "ไม่ชอบ"));
    await waitFor(async () => expect(await exclusions()).toEqual([]));
  });
  test("เลือกทั้งกลุ่ม แล้วเอาออกทั้งกลุ่ม", async () => {
    const user = await openEditor({ settings: { exclusions: [dislike("milk")] } });
    await user.click(level("ทั้งกลุ่ม", "แพ้"));
    await waitFor(() => expect(isOn("ทั้งกลุ่ม", "แพ้")).toBe(true));
    for (const name of ["กุ้ง", "ปู", "หอย", "ปลาหมึก"]) expect(isOn(name, "แพ้")).toBe(true);
    await user.click(level("ปู", "ไม่ชอบ"));
    await waitFor(() => expect(isOn("ทั้งกลุ่ม", "แพ้")).toBe(false));
    await user.click(level("ทั้งกลุ่ม", "แพ้"));
    await waitFor(() => expect(isOn("ปู", "แพ้")).toBe(true));
    await user.click(level("ทั้งกลุ่ม", "แพ้"));
    await waitFor(async () => expect(await exclusions()).toEqual([dislike("milk")]));
  });
  test("พิมพ์ชื่อที่มีในรายการแล้ว ไม่ให้เพิ่มซ้ำ ชื่อที่ใกล้กันบอกให้รู้", async () => {
    const user = await openEditor({});
    const input = screen.getByRole("textbox", { name: "ชื่อสิ่งที่ไม่กิน" });
    await user.type(input, "กุ้ง");
    expect(screen.getByRole("status").textContent).toContain("มีกุ้งในรายการด้านบนแล้ว");
    noButton("เพิ่มเป็นแพ้");
    await user.type(input, "แห้ง");
    expect(screen.getByRole("status").textContent).toContain("ในรายการด้านบนมีกุ้ง");
    expect(button("เพิ่มเป็นแพ้")).toBeTruthy();
  });
  test("พิมพ์เพิ่มเองแล้วลบ ต้องยืนยันก่อน", async () => {
    const user = await openEditor({});
    expect(screen.getByText(/^แอปยังไม่รู้ว่าเมนูไหนมีสิ่งนี้ จะตัดเฉพาะเมนูที่คุณติดแท็กเอง/)).toBeTruthy();
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "ชื่อสิ่งที่ไม่กิน" });
    await user.type(input, "ผักชี");
    await user.click(button("เพิ่มเป็นแพ้"));
    await waitFor(() => expect(isOn("ผักชี", "แพ้")).toBe(true));
    expect(input.value).toBe("");
    await user.click(button("ลบผักชี"));
    const ask = screen.getByRole("dialog", { name: "ลบผักชี" });
    expect(document.activeElement?.textContent).toBe("ยกเลิก");
    await user.click(within(ask).getByRole("button", { name: "ยกเลิก" }));
    expect(await db.customIngredients.count()).toBe(1);
    await user.click(button("ลบผักชี"));
    await user.click(within(screen.getByRole("dialog", { name: "ลบผักชี" })).getByRole("button", { name: "ลบ" }));
    await waitFor(() => expect(screen.queryByRole("group", { name: "ผักชี" })).toBeNull());
    expect(await exclusions()).toEqual([]);
    expect(screen.getByRole("dialog", { name: "ไม่กินสิ่งนี้" })).toBeTruthy();
  });
  test("ทุกเมนูถูกตัด ไปแก้สิ่งที่ไม่กินจากหน้าสุ่มได้", async () => {
    const user = await open({ menus: [makeMenu({ contains: ["egg"] })], settings: { exclusions: [allergy("egg")] } });
    await user.click(button("แก้สิ่งที่ไม่กิน"));
    await user.click(level("ไข่", "แพ้"));
    await user.click(button("เสร็จ"));
    expect(await screen.findByRole("button", { name: "สุ่มให้เลย" })).toBeTruthy();
    expect(document.activeElement).toBe(button("จากทุกเมนู"));
  });
  test("บันทึกไม่ได้ บอกในแผ่นที่เปิดอยู่", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const user = await openEditor({});
    vi.spyOn(db.settings, "put").mockRejectedValueOnce(new Error("เต็ม"));
    await user.click(level("ไข่", "แพ้"));
    expect((await within(screen.getByRole("dialog")).findByRole("alert")).textContent).toBe("บันทึกไม่สำเร็จ ลองกดอีกครั้ง");
    expect(isOn("ไข่", "แพ้")).toBe(false);
  });
});
