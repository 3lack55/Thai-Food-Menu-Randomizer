// src/features/menus/menus.test.tsx
import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import type { AppDatabase } from "../../data/db";
import { allergy, makeMenu } from "../../domain/testFixtures";
import { button, named, noButton, NOW, openApp, title, type Data } from "../../test/openApp";

let db: AppDatabase;
async function open(data: Data) {
  const app = await openApp(data);
  db = app.db;
  await app.user.click(button("เมนู"));
  return app.user;
}
afterEach(async () => {
  vi.restoreAllMocks();
  await db.delete();
});
const names = (list: string) =>
  within(screen.getByRole("list", { name: list })).queryAllByRole("button", { name: /^แก้ไข/ }).map((item) => item.getAttribute("aria-label")?.slice(5));
const closed = () => waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
const chip = (group: string, name: string) => within(screen.getByRole("group", { name: group })).getByRole("button", { name });
const nameInput = () => screen.getByRole<HTMLInputElement>("textbox", { name: "ชื่อเมนู" });

describe("รายการเมนู", () => {
  test("ค้นหาไม่สนช่องว่าง กรองประเภท และแยกเมนูที่ซ่อน", async () => {
    const user = await open({
      menus: [
        makeMenu({ id: "1", name: "ข้าวผัด" }), makeMenu({ id: "2", name: "ข้าวซอย", category: "noodle" }),
        makeMenu({ id: "3", name: "ข้าวต้ม", hidden: true }), makeMenu({ id: "4", name: "ลาบ", category: "salad" }),
      ],
    });
    await user.type(screen.getByRole("searchbox", { name: "ค้นหาเมนู" }), "ข้ าว");
    expect(names("เมนูทั้งหมด")).toEqual(["ข้าวซอย", "ข้าวผัด"]);
    expect(names("เมนูที่ซ่อนไว้")).toEqual(["ข้าวต้ม"]);
    await user.click(chip("กรองตามประเภท", "เส้น"));
    expect(names("เมนูทั้งหมด")).toEqual(["ข้าวซอย"]);
    await user.click(chip("กรองตามประเภท", "เส้น"));
    await user.click(chip("กรองตามประเภท", "น้ำพริก"));
    expect(screen.getByRole("status").textContent).toBe("ไม่พบเมนูที่ค้นหา");
  });
  test("กดหัวใจแล้วจำไว้ กดซ้ำคือเอาออก", async () => {
    const user = await open({ menus: named("ก") });
    const heart = () => button("เมนูโปรด ก").getAttribute("aria-pressed");
    await user.click(button("เมนูโปรด ก"));
    await waitFor(() => expect(heart()).toBe("true"));
    expect(await db.menus.get("id-ก")).toMatchObject({ favorite: true, editedFields: [] });
    await user.click(button("เมนูโปรด ก"));
    await waitFor(() => expect(heart()).toBe("false"));
  });
});

describe("เพิ่มเมนู", () => {
  test("ใส่แค่ชื่อกับประเภท แล้วสุ่มเจอพร้อมป้าย แต่คนแพ้สุ่มไม่เจอ", async () => {
    const user = await open({});
    await user.click(button("เพิ่มเมนู"));
    expect(screen.queryByRole("alert")).toBeNull();
    await user.click(button("บันทึก"));
    expect(screen.getByRole("alert").textContent).toBe("ใส่ชื่อเมนูและเลือกประเภทก่อน");
    await user.type(nameInput(), "ข้าวแกงใต้");
    await user.click(chip("ประเภท", "ข้าว"));
    expect(screen.queryByRole("alert")).toBeNull();
    await user.click(button("บันทึก"));
    await closed();
    expect(await screen.findByText("ยังไม่ระบุส่วนผสม")).toBeTruthy();
    expect(await db.menus.toArray()).toMatchObject([
      { name: "ข้าวแกงใต้", category: "rice", origin: "user", proteinOptions: [], price: null, ingredientsKnown: false },
    ]);
    await user.click(button("สุ่ม"));
    await user.click(button("สุ่มให้เลย"));
    expect(title()).toBe("ข้าวแกงใต้");
    await db.settings.update("settings", { exclusions: [allergy("egg")] });
    expect(await screen.findByText("ทุกเมนูมีสิ่งที่คุณไม่กิน")).toBeTruthy();
  });
  test("เตือนชื่อซ้ำแต่ยังบันทึกได้ และบอกเมื่อเมนูเดิมซ่อนอยู่", async () => {
    const user = await open({ menus: [makeMenu({ id: "a", name: "ข้าวผัด", hidden: true })] });
    await user.click(button("เพิ่มเมนู"));
    await user.type(nameInput(), "ข้าว ผัด");
    expect(within(screen.getByRole("dialog")).getByRole("status").textContent).toBe("มีเมนูชื่อ ข้าวผัด อยู่แล้ว แต่ซ่อนไว้");
    await user.click(chip("ประเภท", "ข้าว"));
    await user.click(button("บันทึก"));
    await closed();
    expect(await db.menus.count()).toBe(2);
  });
  test("กรอกรายละเอียดครบ เก็บตรงทุกช่อง", async () => {
    const user = await open({});
    await user.click(button("เพิ่มเมนู"));
    await user.type(nameInput(), "เมนูเต็ม");
    await user.click(chip("ประเภท", "ผัด ทอด"));
    await user.click(screen.getByText("รายละเอียดเพิ่มเติม"));
    await user.click(chip("เนื้อสัตว์ที่เลือกได้", "หมูกรอบ"));
    await user.click(chip("ความเผ็ดที่เลือกได้", "เผ็ดมาก"));
    await user.click(chip("งบ", "ถูก"));
    await user.click(chip("งบ", "แพง"));
    await user.click(chip("งบ", "แพง"));
    expect(chip("งบ", "แพง").getAttribute("aria-pressed")).toBe("false");
    await user.click(chip("งบ", "แพง"));
    await user.click(chip("ทำเองหรือซื้อ", "ซื้อ"));
    await user.click(chip("มีแน่ เอาออกไม่ได้", "น้ำปลา"));
    await user.click(chip("บางร้านใส่ หรือขอไม่ใส่ได้", "ถั่วลิสง"));
    await user.click(screen.getByRole("checkbox", { name: "ระบุส่วนผสมครบแล้ว รวมของเพิ่ม" }));
    await user.click(button("เพิ่มของเพิ่ม"));
    await user.type(screen.getByRole("textbox", { name: "ชื่อของเพิ่มที่ 1" }), "ไข่ดาว");
    await user.click(screen.getByText("ยังไม่ระบุว่ามีอะไร"));
    await user.click(chip("ส่วนผสมของไข่ดาว", "ไข่"));
    const known = screen.getByRole<HTMLInputElement>("checkbox", { name: "ระบุส่วนผสมครบแล้ว รวมของเพิ่ม" });
    expect(known.checked).toBe(false);
    await user.click(known);
    await user.click(button("บันทึก"));
    await closed();
    expect(await db.menus.toArray()).toMatchObject([{
      name: "เมนูเต็ม", category: "stirfry", proteinOptions: ["crispy_pork"], spiceOptions: [3], price: 3, sources: ["buy"],
      contains: ["fish_sauce"], mayContain: ["peanut"], addOns: [{ name: "ไข่ดาว", contains: ["egg"] }], ingredientsKnown: true,
    }]);
  });
});

describe("แก้ ซ่อน และลบ", () => {
  test("แก้และลบของเพิ่มเฉพาะแถวที่เลือก แถวอื่นอยู่เหมือนเดิม และบอกเมื่อต้องยืนยันส่วนผสมใหม่", async () => {
    const addOns = ["ไข่ดาว", "กุนเชียง", "หมูกรอบ"].map((name) => ({ name, contains: [] }));
    const user = await open({ menus: [makeMenu({ id: "a", name: "ก", addOns })] });
    const note = /^ยังไม่ระบุส่วนผสมครบ/;
    await user.click(button("แก้ไขก"));
    expect(screen.getByText("รายละเอียดเพิ่มเติม").closest("details")?.open).toBe(true);
    await user.click(button("ลบของเพิ่มที่ 2"));
    expect(screen.queryByText(note)).toBeNull();
    await user.type(screen.getByRole("textbox", { name: "ชื่อของเพิ่มที่ 2" }), "ทอด");
    expect(screen.getByText(note)).toBeTruthy();
    await user.click(button("บันทึก"));
    await closed();
    expect((await db.menus.get("a"))?.addOns.map(({ name }) => name)).toEqual(["ไข่ดาว", "หมูกรอบทอด"]);
  });
  test("ติดแท็กสิ่งที่พิมพ์เองแล้วเมนูถูกตัด ไม่มีสิ่งที่พิมพ์เองก็ไม่แสดงช่องนี้", async () => {
    const custom = { ...allergy("egg"), target: { kind: "custom" as const, customId: "k" } };
    const user = await open({ menus: named("ก", "ข"), customIngredients: [{ id: "k", name: "ผักชี" }], settings: { exclusions: [custom] } });
    await user.click(button("แก้ไขก"));
    await user.click(chip("มีสิ่งที่คุณเพิ่มเอง", "ผักชี"));
    await user.click(button("บันทึก"));
    await closed();
    await user.click(button("สุ่ม"));
    await user.click(await screen.findByRole("button", { name: "ตัดออก 1 เมนู" }));
    expect(screen.getByText("มีผักชี (แพ้)")).toBeTruthy();
    await user.click(button("เสร็จ"));
    await db.customIngredients.clear();
    await user.click(button("เมนู"));
    await user.click(button("แก้ไขข"));
    await waitFor(() => expect(screen.queryByRole("group", { name: "มีสิ่งที่คุณเพิ่มเอง" })).toBeNull());
  });
  test("แก้แท็กเมนูที่กำลังแสดงผล ผลเดิมหายไป", async () => {
    const user = await open({ menus: named("ก") });
    await user.click(button("สุ่ม"));
    await user.click(button("สุ่มให้เลย"));
    await user.click(button("เมนู"));
    await user.click(button("แก้ไขก"));
    await user.click(chip("บางร้านใส่ หรือขอไม่ใส่ได้", "ถั่วลิสง"));
    await user.click(button("บันทึก"));
    await closed();
    expect(await db.menus.get("id-ก")).toMatchObject({ mayContain: ["peanut"], editedFields: ["mayContain"] });
    await user.click(button("สุ่ม"));
    noButton("เอาอันนี้");
  });
  test("ซ่อนแล้วสุ่มไม่เจอ และเลิกซ่อนได้ เมนูตั้งต้นไม่มีปุ่มลบ", async () => {
    const user = await open({ menus: named("ก") });
    for (const hidden of [true, false]) {
      await user.click(button("แก้ไขก"));
      noButton("ลบเมนู");
      await user.click(screen.getByRole("checkbox", { name: "ซ่อนเมนูนี้ ไม่ให้สุ่มเจอ" }));
      await user.click(button("บันทึก"));
      await closed();
      await waitFor(() => expect(names(hidden ? "เมนูที่ซ่อนไว้" : "เมนูทั้งหมด")).toEqual(["ก"]));
    }
  });
  test("ทุกเมนูซ่อนอยู่ หน้าสุ่มพาไปหน้าเมนู", async () => {
    const user = await open({ menus: [makeMenu({ hidden: true })] });
    await user.click(button("สุ่ม"));
    await user.click(button("ไปที่เมนู"));
    expect(title()).toBe("เมนู");
  });
  test("ลบเมนูที่เพิ่มเองต้องยืนยันก่อน และประวัติยังอ่านได้", async () => {
    const user = await open({
      menus: [makeMenu({ id: "mine", name: "ของฉัน", origin: "user" })], collections: [{ id: "c", name: "ชุด", menuIds: ["mine"] }],
      history: [{ id: "h", menuId: "mine", eatenAt: NOW, label: "ของฉัน · ไก่" }],
    });
    await user.click(button("แก้ไขของฉัน"));
    await user.click(button("ลบเมนู"));
    await user.click(within(screen.getByRole("dialog", { name: "ลบของฉัน" })).getByRole("button", { name: "ยกเลิก" }));
    expect(await db.menus.count()).toBe(1);
    await user.click(button("ลบเมนู"));
    await user.click(button("ลบ"));
    await closed();
    expect(await db.menus.count()).toBe(0);
    expect((await db.collections.get("c"))?.menuIds).toEqual([]);
    await user.click(button("ตั้งค่า"));
    await user.click(button(/^ประวัติ/));
    expect(screen.getByText("ของฉัน · ไก่")).toBeTruthy();
  });
  test("ปิดฟอร์มที่แก้ค้างไว้ต้องถามก่อน ทั้งปุ่ม พื้นหลัง และปุ่มย้อนกลับ", async () => {
    const user = await open({ menus: named("ก") });
    await user.click(button("แก้ไขก"));
    const sheet = screen.getByRole("dialog", { name: "แก้ไขเมนู" });
    await user.type(nameInput(), "ข");
    for (const dismiss of [
      () => user.click(within(sheet).getByRole("button", { name: "ยกเลิก" })),
      () => user.click(sheet),
      async () => { expect(fireEvent(sheet, new Event("cancel", { cancelable: true }))).toBe(false); },
    ]) {
      await dismiss();
      const ask = screen.getByRole("dialog", { name: "ทิ้งที่แก้ไว้ไหม" });
      // ปุ่มย้อนกลับต้องปิดกล่องถามได้ แม้ฟอร์มข้างหลังห้ามปิด
      expect(fireEvent(ask, new Event("cancel", { cancelable: true, bubbles: true }))).toBe(true);
      await user.click(within(ask).getByRole("button", { name: "ยกเลิก" }));
      expect(nameInput().value).toBe("กข");
    }
    await user.click(sheet);
    await user.click(button("ทิ้ง"));
    await closed();
    expect((await db.menus.get("id-ก"))?.name).toBe("ก");
    await user.click(button("แก้ไขก"));
    // เปิดเมนูเดิมต้องไม่เตือนว่าชื่อซ้ำกับตัวเอง
    expect(within(screen.getByRole("dialog")).queryByRole("status")).toBeNull();
    await user.click(button("ยกเลิก"));
    await closed();
  });
  test("เบราว์เซอร์บังคับปิดแผ่นขณะแก้ค้าง ฟอร์มเปิดคืนพร้อมสิ่งที่พิมพ์และถามก่อน", async () => {
    const user = await open({ menus: named("ก") });
    await user.click(button("แก้ไขก"));
    await user.type(nameInput(), "ข");
    act(() => screen.getByRole<HTMLDialogElement>("dialog").close());
    expect(nameInput().value).toBe("กข");
    await user.click(within(screen.getByRole("dialog", { name: "ทิ้งที่แก้ไว้ไหม" })).getByRole("button", { name: "ทิ้ง" }));
    await closed();
  });
  test("แตะเลือกแล้วแตะออกจนเหมือนเดิม ปิดได้โดยไม่ถาม", async () => {
    const user = await open({ menus: [makeMenu({ name: "ก", spiceOptions: [1, 2] })] });
    await user.click(button("แก้ไขก"));
    await user.click(chip("ความเผ็ดที่เลือกได้", "เผ็ดน้อย"));
    await user.click(chip("ความเผ็ดที่เลือกได้", "เผ็ดน้อย"));
    await user.click(button("ยกเลิก"));
    await closed();
  });
  test("ระหว่างบันทึกกดซ้ำหรือย้อนกลับไม่ได้", async () => {
    const user = await open({});
    await user.click(button("เพิ่มเมนู"));
    await user.type(nameInput(), "ก");
    await user.click(chip("ประเภท", "ข้าว"));
    let finish = () => {};
    vi.spyOn(db.menus, "add").mockReturnValueOnce(new Promise<void>((resolve) => { finish = resolve; }) as never);
    await user.click(button("บันทึก"));
    expect(button("บันทึก").hasAttribute("disabled")).toBe(true);
    expect(fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }))).toBe(false);
    expect(screen.queryByRole("dialog", { name: "ทิ้งที่แก้ไว้ไหม" })).toBeNull();
    finish();
    await closed();
  });
  test("บันทึกไม่ได้ ฟอร์มยังอยู่พร้อมสิ่งที่พิมพ์ และกดใหม่ได้", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const user = await open({ menus: named("ก") });
    await user.click(button("แก้ไขก"));
    await user.type(nameInput(), "ข");
    vi.spyOn(db.menus, "put").mockRejectedValueOnce(new Error("เต็ม"));
    await user.click(button("บันทึก"));
    expect(await within(screen.getByRole("dialog")).findByRole("alert")).toBeTruthy();
    expect(nameInput().value).toBe("กข");
    await user.click(button("บันทึก"));
    await closed();
    expect((await db.menus.get("id-ก"))?.name).toBe("กข");
  });
});
