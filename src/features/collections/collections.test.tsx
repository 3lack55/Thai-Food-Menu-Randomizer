// src/features/collections/collections.test.tsx
import { screen, waitFor, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { afterEach, expect, test } from "vitest";
import type { AppDatabase } from "../../data/db";
import { makeMenu } from "../../domain/testFixtures";
import { button, named, openApp, title, type Data } from "../../test/openApp";

let db: AppDatabase;
async function open(data: Data) {
  const app = await openApp(data);
  db = app.db;
  await app.user.click(button("ชุด"));
  return app.user;
}
afterEach(() => db.delete());
const closed = () => waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

test("สร้างชุดแล้วสุ่มจากชุดนั้นได้ทันที", async () => {
  const user = await open({ menus: [...named("ก", "ข"), makeMenu({ id: "h", name: "ซ่อนอยู่", hidden: true })] });
  await user.click(button("สร้างชุด"));
  expect(screen.queryByRole("checkbox", { name: "ซ่อนอยู่" })).toBeNull();
  await user.click(screen.getByRole("checkbox", { name: "ข" }));
  await user.click(button("บันทึก"));
  expect(screen.getByRole("alert").textContent).toBe("ใส่ชื่อชุดก่อน");
  await user.type(screen.getByRole("textbox", { name: "ชื่อชุด" }), " มื้อดึก ");
  expect(screen.getByRole("status").textContent).toBe("เลือกแล้ว 1 เมนู");
  await user.click(button("บันทึก"));
  await closed();
  await user.click(await screen.findByRole("button", { name: "สุ่มจากชุดมื้อดึก" }));
  expect(button("จากชุด มื้อดึก")).toBeTruthy();
  await user.click(button("สุ่มให้เลย"));
  expect(title()).toBe("ข");
});
test("มีหลายชุด สุ่มจากชุดที่กด", async () => {
  const user = await open({
    menus: named("ก", "ข"), collections: [{ id: "1", name: "ก", menuIds: ["id-ก"] }, { id: "2", name: "ข", menuIds: ["id-ข"] }],
  });
  await user.click(button("สุ่มจากชุดข"));
  expect(button("จากชุด ข")).toBeTruthy();
});
test("เปลี่ยนชื่อและเอาเมนูออก แก้ชุดเดิมไม่สร้างใหม่ จำนวนไม่นับเมนูที่ซ่อน", async () => {
  const user = await open({
    menus: [...named("ก", "ข"), makeMenu({ id: "h", hidden: true })], collections: [{ id: "c", name: "เดิม", menuIds: ["id-ก", "id-ข", "h"] }],
  });
  expect(screen.getByText("2 เมนู")).toBeTruthy();
  await user.click(button("แก้ไขชุดเดิม"));
  expect(screen.getByRole("status").textContent).toBe("เลือกแล้ว 2 เมนู");
  await user.type(screen.getByRole("textbox", { name: "ชื่อชุด" }), "ใหม่");
  await user.click(screen.getByRole("checkbox", { name: "ก" }));
  await user.click(button("บันทึก"));
  await closed();
  expect(await db.collections.toArray()).toEqual([{ id: "c", name: "เดิมใหม่", menuIds: ["id-ข", "h"] }]);
});
test.each([
  ["ชื่อ", async (user: UserEvent) => user.type(screen.getByRole("textbox", { name: "ชื่อชุด" }), "x")],
  ["เมนูในชุด", async (user: UserEvent) => user.click(screen.getByRole("checkbox", { name: "ก" }))],
])("แก้%sค้างไว้แล้วปิด ต้องถามก่อน", async (_, edit) => {
  const user = await open({ menus: named("ก"), collections: [{ id: "c", name: "เดิม", menuIds: ["id-ก"] }] });
  await user.click(button("แก้ไขชุดเดิม"));
  await edit(user);
  await user.click(button("ยกเลิก"));
  expect(screen.getByRole("dialog", { name: "ทิ้งที่แก้ไว้ไหม" })).toBeTruthy();
});
test("เอาเมนูออกแล้วติ๊กกลับ ปิดได้โดยไม่ถาม", async () => {
  const user = await open({ menus: named("ก", "ข"), collections: [{ id: "c", name: "เดิม", menuIds: ["id-ก", "id-ข"] }] });
  await user.click(button("แก้ไขชุดเดิม"));
  await user.click(screen.getByRole("checkbox", { name: "ก" }));
  await user.click(screen.getByRole("checkbox", { name: "ก" }));
  await user.click(button("ยกเลิก"));
  await closed();
});
test("ลบชุดต้องยืนยันก่อน และเมนูยังอยู่", async () => {
  const user = await open({ menus: named("ก"), collections: [{ id: "c", name: "เดิม", menuIds: ["id-ก"] }] });
  await user.click(button("แก้ไขชุดเดิม"));
  await user.click(button("ลบชุด"));
  expect(await db.collections.count()).toBe(1);
  expect(document.activeElement?.textContent).toBe("ยกเลิก");
  await user.click(within(screen.getByRole("dialog", { name: "ลบชุดเดิม" })).getByRole("button", { name: "ลบ" }));
  await closed();
  expect(await db.collections.count()).toBe(0);
  expect(await db.menus.count()).toBe(1);
});
test("สุ่มจากชุดว่าง หน้าสุ่มพากลับไปหน้าชุด", async () => {
  const user = await open({ menus: named("ก"), collections: [{ id: "c", name: "ว่าง", menuIds: [] }] });
  await user.click(button("สุ่มจากชุดว่าง"));
  expect(screen.getByRole("status").textContent).toBe("ยังไม่มีเมนูให้สุ่ม");
  await user.click(button("ไปที่ชุดเมนู"));
  expect(title()).toBe("ชุดเมนู");
});
