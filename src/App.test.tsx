// src/App.test.tsx
import "fake-indexeddb/auto";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { App } from "./App";
import riceEgg from "./assets/rice-egg.svg";
import { AppDatabase, DEFAULT_SETTINGS } from "./data/db";
import { allergy, dislike, makeMenu, reason } from "./domain/testFixtures";
import type { Collection, CustomIngredient, HistoryEntry, MenuItem, Settings } from "./domain/types";

const NOW = new Date(2026, 0, 15, 12).getTime();
type Data = {
  menus?: MenuItem[]; settings?: Partial<Settings>; collections?: Collection[];
  history?: HistoryEntry[]; customIngredients?: CustomIngredient[];
};
let db: AppDatabase;

async function open({ menus = [], settings = {}, collections = [], history = [], customIngredients = [] }: Data) {
  db = new AppDatabase(`app-${crypto.randomUUID()}`);
  await db.menus.bulkAdd(menus);
  await db.collections.bulkAdd(collections);
  await db.history.bulkAdd(history);
  await db.customIngredients.bulkAdd(customIngredients);
  await db.settings.add({ ...DEFAULT_SETTINGS, ...settings, key: "settings" });
  // rng เป็น 0 เสมอ: ได้เมนูแรกที่เหลือ ตัวเลือกแรก และของเพิ่มอย่างแรก
  render(<StrictMode><App db={db} rng={() => 0} now={() => NOW} /></StrictMode>);
  await screen.findByRole("heading", { name: "วันนี้กินอะไรดี" });
  return userEvent.setup();
}
afterEach(async () => {
  vi.restoreAllMocks();
  await db.delete();
});

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const named = (...names: string[]) => names.map((name) => makeMenu({ id: `id-${name}`, name }));

const noButton = (name: string | RegExp) => expect(screen.queryByRole("button", { name })).toBeNull();
const title = () => screen.getByRole("heading", { level: 1 }).textContent;

describe("สุ่มและขอใหม่", () => {
  test("แตะเดียวได้ผลพร้อมรายละเอียด ทั้งจากปุ่มและจากกระบอก", async () => {
    const kaprao = makeMenu({
      name: "ข้าวผัดกะเพรา", proteinOptions: ["crispy_pork", "chicken"], spiceOptions: [2, 3], addOns: [{ name: "ไข่ดาว", contains: ["egg"] }],
    });
    const user = await open({ menus: [kaprao] });
    for (const name of ["สุ่มให้เลย", "แตะกระบอกเซียมซีเพื่อสุ่ม"]) {
      await user.click(button(name));
      expect(title()).toBe("ข้าวผัดกะเพรา");
      expect(within(screen.getByRole("list", { name: "รายละเอียด" })).getAllByRole("listitem").map((item) => item.textContent))
        .toEqual(["หมูกรอบ", "เผ็ดกลาง", "ไข่ดาว"]);
      expect(document.querySelector(".food-art")?.getAttribute("src")).toBe(riceEgg);
      expect(document.activeElement?.textContent).toBe("ข้าวผัดกะเพรา");
      await user.click(button("เริ่มใหม่"));
    }
  });
  test.each([4, 5])("ขอใหม่ครบ 3 ครั้งแล้วปุ่มหายไป และไม่มีเมนูซ้ำ (มี %i เมนู)", async (count) => {
    const user = await open({ menus: named("ก", "ข", "ค", "ง", "จ").slice(0, count) });
    await user.click(button("สุ่มให้เลย"));
    const seen = [title()];
    for (const left of [3, 2, 1]) {
      await user.click(button(`ขอใหม่ (เหลือ ${left})`));
      seen.push(title());
    }
    expect(new Set(seen).size).toBe(4);
    noButton(/ขอใหม่/);
    expect(screen.queryByText("ไม่มีเมนูอื่นที่ตรงเงื่อนไขแล้ว")).toBeNull();
  });
  test("เมนูหมดก่อนครบ 3 ครั้ง คงผลเดิมและบอกว่าไม่มีตัวเลือกอื่น", async () => {
    const user = await open({ menus: named("ก", "ข") });
    await user.click(button("สุ่มให้เลย"));
    await user.click(button("ขอใหม่ (เหลือ 3)"));
    expect(title()).toBe("ข");
    noButton(/ขอใหม่/);
    expect(screen.getByText("ไม่มีเมนูอื่นที่ตรงเงื่อนไขแล้ว")).toBeTruthy();
  });
  test("สลับไปแท็บตั้งค่าแล้วกลับมา ผลยังอยู่", async () => {
    const user = await open({ menus: named("ก", "ข") });
    await user.click(button("สุ่มให้เลย"));
    await user.click(button("ตั้งค่า"));
    await user.click(button("สุ่ม"));
    expect(title()).toBe("ก");
    expect(button("ขอใหม่ (เหลือ 3)")).toBeTruthy();
  });
});

describe("เอาอันนี้", () => {
  test("กดรัวก็บันทึกครั้งเดียว แล้วเมนูนั้นพัก", async () => {
    const user = await open({ menus: named("ก", "ข") });
    await user.click(button("สุ่มให้เลย"));
    await user.dblClick(button("เอาอันนี้"));
    expect((await screen.findByRole("status")).textContent).toBe("บันทึกแล้ว เมนูนี้จะพัก 3 วัน");
    expect(await db.history.toArray()).toMatchObject([{ menuId: "id-ก", eatenAt: NOW, label: "ก" }]);
    noButton(/ขอใหม่|เอาอันนี้/);
    await user.click(button("เริ่มใหม่"));
    await screen.findByText("พักอยู่ 1");
    await user.click(button("สุ่มให้เลย"));
    expect(title()).toBe("ข");
  });
  test("ปิดช่วงพักไว้ ไม่บอกจำนวนวัน", async () => {
    const user = await open({ menus: named("ก"), settings: { restDays: 0 } });
    await user.click(button("สุ่มให้เลย"));
    await user.click(button("เอาอันนี้"));
    expect((await screen.findByRole("status")).textContent).toBe("บันทึกแล้ว");
  });
  test("บันทึกไม่ได้ บอกผู้ใช้และกดใหม่ได้", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const user = await open({ menus: named("ก") });
    await user.click(button("สุ่มให้เลย"));
    vi.spyOn(db.history, "add").mockRejectedValueOnce(new Error("เต็ม"));
    await user.click(button("เอาอันนี้"));
    expect((await screen.findByRole("alert")).textContent).toBe("บันทึกไม่สำเร็จ ลองกดอีกครั้ง");
    await user.click(button("เอาอันนี้"));
    await screen.findByRole("status");
    expect(await db.history.count()).toBe(1);
  });
  test("ทุกเมนูพักอยู่ ยังสุ่มได้และบอกว่าผ่อนช่วงพัก", async () => {
    const user = await open({ menus: named("ก"), history: [{ id: "h", menuId: "id-ก", eatenAt: NOW, label: "ก" }] });
    expect(screen.getByText("พักอยู่ทั้ง 1 เมนู")).toBeTruthy();
    await user.click(button("สุ่มให้เลย"));
    expect(screen.getByText("ทุกเมนูที่เหลือยังพักอยู่ จึงเลือกเมนูที่ไม่ได้กินนานที่สุดให้")).toBeTruthy();
  });
});

describe("ตัวกรองและขอบเขต", () => {
  const mixed = [
    makeMenu({ id: "rice", name: "ข้าว", category: "rice", proteinOptions: ["pork"], spiceOptions: [0], price: 1, sources: ["buy"] }),
    makeMenu({ id: "noodle", name: "เส้น", category: "noodle", proteinOptions: ["shrimp"], spiceOptions: [3], price: 3, sources: ["cook"] }),
  ];
  test.each([
    ["เนื้อสัตว์", "กุ้ง"], ["ความเผ็ด", "เผ็ดมาก"], ["งบ", "แพง"], ["ทำเอง/ซื้อ", "ทำเอง"],
  ])("กรอง%sเป็น%s", async (chip, option) => {
    const user = await open({ menus: mixed });
    expect(screen.getByText(/^สุ่มได้ 2 เมนู/)).toBeTruthy();
    await user.click(button(chip));
    await user.click(within(screen.getByRole("dialog", { name: chip })).getByRole("checkbox", { name: option }));
    await user.click(button("เสร็จ"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText(/^สุ่มได้ 1 เมนู/)).toBeTruthy();
    expect(button(`${chip} 1`)).toBeTruthy();
    await user.click(button("สุ่มให้เลย"));
    expect(title()).toBe("เส้น");
  });
  test("เลือกหลายค่าในกลุ่มเดียวเป็นหรือ และเอาออกทีละค่าได้", async () => {
    const user = await open({ menus: mixed });
    await user.click(button("ความเผ็ด"));
    await user.click(screen.getByRole("checkbox", { name: "ไม่เผ็ด" }));
    await user.click(screen.getByRole("checkbox", { name: "เผ็ดมาก" }));
    expect(screen.getByText(/^สุ่มได้ 2 เมนู/)).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: "ไม่เผ็ด" }));
    expect(screen.getByText(/^สุ่มได้ 1 เมนู/)).toBeTruthy();
  });
  test("กรองประเภท แล้วตัวกรองยังอยู่เมื่อเริ่มใหม่", async () => {
    const user = await open({ menus: mixed });
    await user.click(button("เส้น"));
    await user.click(button("สุ่มให้เลย"));
    expect(title()).toBe("เส้น");
    await user.click(button("เริ่มใหม่"));
    expect(button("เส้น").getAttribute("aria-pressed")).toBe("true");
    await user.click(button("เส้น"));
    expect(screen.getByText(/^สุ่มได้ 2 เมนู/)).toBeTruthy();
  });
  test("ไม่มีเมนูตรงตัวกรอง ล้างแล้วสุ่มได้", async () => {
    const user = await open({ menus: mixed });
    await user.click(button("แกง ต้ม"));
    expect(screen.getByRole("status").textContent).toBe("ไม่มีเมนูที่ตรงกับตัวกรอง");
    noButton("สุ่มให้เลย");
    await user.click(button("ล้างตัวกรอง"));
    expect(button("สุ่มให้เลย")).toBeTruthy();
  });
  test("สุ่มจากชุด", async () => {
    const user = await open({ menus: mixed, collections: [{ id: "c", name: "มื้อดึก", menuIds: ["noodle"] }] });
    await user.click(button("จากทุกเมนู"));
    await user.click(screen.getByRole("radio", { name: "ชุด มื้อดึก (1 เมนู)" }));
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "ชุด มื้อดึก (1 เมนู)" }).checked).toBe(true);
    await user.click(button("เสร็จ"));
    expect(button("จากชุด มื้อดึก")).toBeTruthy();
    await user.click(button("สุ่มให้เลย"));
    expect(title()).toBe("เส้น");
  });
  test("เลือกเอง ติ๊กหลายเมนูติดกันแล้วจำไว้ในเครื่อง เมนูที่ซ่อนไม่อยู่ในรายการ", async () => {
    const user = await open({ menus: [...mixed, makeMenu({ id: "hidden", name: "ซ่อนอยู่", hidden: true })], settings: { pickedMenuIds: ["hidden"] } });
    await user.click(button("จากทุกเมนู"));
    await user.click(screen.getByRole("radio", { name: "เลือกเอง (0 เมนู)" }));
    await user.click(button("เสร็จ"));
    expect(screen.getByRole("status").textContent).toBe("ยังไม่มีเมนูให้สุ่ม");
    await user.click(button("เลือกเมนู"));
    expect(screen.queryByRole("checkbox", { name: "ซ่อนอยู่" })).toBeNull();
    await user.click(screen.getByRole("checkbox", { name: "ข้าว" }));
    await user.click(screen.getByRole("checkbox", { name: "เส้น" }));
    await user.click(screen.getByRole("checkbox", { name: "ข้าว" }));
    await user.click(button("เสร็จ"));
    // ปุ่มที่เปิดแผ่นหายไปแล้ว โฟกัสต้องไม่หลุดไปที่ต้นหน้า
    expect(document.activeElement).toBe(button("จากที่เลือกเอง"));
    await screen.findByText(/^สุ่มได้ 1 เมนู/);
    expect((await db.settings.get("settings"))?.pickedMenuIds).toEqual(["hidden", "noodle"]);
  });
  test("แตะพื้นหลังปิดแผ่น แตะในแผ่นไม่ปิด", async () => {
    const user = await open({ menus: mixed });
    await user.click(button("งบ"));
    await user.click(screen.getByRole("heading", { name: "งบ" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    await user.click(screen.getByRole("dialog"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("สิ่งที่ไม่กิน", () => {
  const padThai = makeMenu({ id: "pad", name: "ผัดไทย", mayContain: ["peanut", "shrimp"] });
  const massaman = makeMenu({ id: "mas", name: "มัสมั่น", contains: ["peanut"] });

  test("เห็นเมนูที่ถูกตัดพร้อมเหตุผลทุกข้อ ยืนยันแล้วกลับมา และยกเลิกได้", async () => {
    const user = await open({ menus: [padThai, massaman], settings: { exclusions: [allergy("peanut"), allergy("shrimp")] } });
    expect(screen.getByRole("status").textContent).toBe("ทุกเมนูมีสิ่งที่คุณไม่กิน");
    expect(button("เปลี่ยนขอบเขต")).toBeTruthy();
    await user.click(button("ดูเมนูที่ถูกตัด"));
    const cut = within(screen.getByRole("list", { name: "ถูกตัดออก" })).getAllByRole("listitem").map((item) => item.textContent);
    expect(cut[0]).toContain("บางร้านใส่ถั่วลิสง (แพ้), บางร้านใส่กุ้ง (แพ้)");
    expect(cut[1]).toContain("มีถั่วลิสง (แพ้)");
    await user.click(button("ฉันกินมัสมั่นได้"));
    await screen.findByRole("button", { name: "ยกเลิกการยืนยันมัสมั่น" });
    expect(within(screen.getByRole("list", { name: "ที่ยืนยันไว้" })).getByRole("listitem").textContent).toContain("มีถั่วลิสง (แพ้)");
    await user.click(button("ยกเลิกการยืนยันมัสมั่น"));
    await waitFor(() => noButton("ยกเลิกการยืนยันมัสมั่น"));
    await user.click(await screen.findByRole("button", { name: "ฉันกินมัสมั่นได้" }));
    await screen.findByRole("button", { name: "ยกเลิกการยืนยันมัสมั่น" });
    await user.click(button("เสร็จ"));
    expect(button("ตัดออก 1 เมนู")).toBeTruthy();
    await user.click(button("สุ่มให้เลย"));
    expect(title()).toBe("มัสมั่น");
    expect(screen.getByRole("note").textContent).toBe("คุณยืนยันว่ากินได้: ถั่วลิสง");
    expect(screen.getByText("แท็กส่วนผสมอิงสูตรทั่วไป ถ้าแพ้อาหารให้ถามร้านทุกครั้ง")).toBeTruthy();
  });
  test("เตือนให้ถามร้านครบทุกสิ่ง และไม่ขึ้นข้อความคนแพ้เมื่อแค่ไม่ชอบ", async () => {
    const user = await open({ menus: [padThai], settings: { exclusions: [dislike("peanut"), dislike("shrimp")] } });
    noButton(/ตัดออก|ยืนยันไว้/);
    await user.click(button("สุ่มให้เลย"));
    expect(screen.getByRole("note").textContent).toBe("ถามร้านก่อนสั่ง: มีถั่วลิสงหรือกุ้งไหม ขอไม่ใส่ได้หรือเปล่า");
    expect(screen.queryByText(/ถ้าแพ้อาหารให้ถามร้านทุกครั้ง/)).toBeNull();
  });
  test("ไม่มีเมนูถูกตัดแต่มีที่ยืนยันไว้ ยังเปิดไปยกเลิกได้", async () => {
    const user = await open({
      menus: [
        { ...massaman, confirmedSafe: [reason("peanut")] },
        { ...padThai, hidden: true, confirmedSafe: [reason("peanut")] },
      ],
      settings: { exclusions: [allergy("peanut")] },
    });
    await user.click(button("ยืนยันไว้ 1 เมนู"));
    expect(screen.getByText("ไม่มีเมนูที่ถูกตัดออก")).toBeTruthy();
    expect(button("ยกเลิกการยืนยันมัสมั่น")).toBeTruthy();
  });
  test("รายการไม่กินเปลี่ยนขณะผลแสดงอยู่ ผลเดิมหายไปและเมนูนั้นถูกตัด", async () => {
    const user = await open({ menus: [massaman] });
    await user.click(button("สุ่มให้เลย"));
    expect(title()).toBe("มัสมั่น");
    await db.settings.update("settings", { exclusions: [allergy("peanut")] });
    await waitFor(() => noButton("เอาอันนี้"));
    expect(screen.getByRole("status").textContent).toBe("ทุกเมนูมีสิ่งที่คุณไม่กิน");
  });
  test("ยังไม่ระบุส่วนผสม และแพ้สิ่งที่พิมพ์เอง บอกไว้ในผล", async () => {
    const custom = { ...allergy("peanut"), target: { kind: "custom" as const, customId: "k" } };
    const user = await open({
      menus: [makeMenu({ name: "เมนูใหม่", ingredientsKnown: false, confirmedSafe: [reason("unverified:custom:k")] })],
      customIngredients: [{ id: "k", name: "ผักชี" }], settings: { exclusions: [custom] },
    });
    await user.click(button("สุ่มให้เลย"));
    expect(screen.getByText("ยังไม่ระบุส่วนผสม")).toBeTruthy();
    expect(screen.getByRole("note").textContent).toBe("ยังไม่ระบุส่วนผสม อาจมีผักชี แต่คุณยืนยันว่ากินได้");
    expect(screen.getByText("แอปยังไม่รู้ว่าเมนูไหนมีผักชี จะตัดเฉพาะเมนูที่คุณติดแท็กเอง")).toBeTruthy();
  });
});

test("เลือกสีแล้วเปลี่ยนทันทีและจำไว้", async () => {
  const user = await open({ menus: named("ก") });
  expect(document.documentElement.dataset.theme).toBe("pandan");
  await user.click(button("ตั้งค่า"));
  expect(screen.getAllByRole("radio")).toHaveLength(4);
  await user.click(screen.getByRole("radio", { name: "เผือก" }));
  await waitFor(() => expect(document.documentElement.dataset.theme).toBe("taro"));
  expect((await db.settings.get("settings"))?.theme).toBe("taro");
});
