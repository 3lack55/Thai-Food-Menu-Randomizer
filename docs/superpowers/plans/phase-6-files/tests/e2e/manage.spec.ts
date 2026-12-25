import { button, expect, heading, openHome, pick, spin, tab, test } from "./app";

test("เพิ่มเมนู รวมเป็นชุด แล้วสุ่มจากชุดนั้น", async ({ page }) => {
  await openHome(page);
  await tab(page, "เมนู").click();
  await button(page, "เพิ่มเมนู").click();
  await page.getByRole("textbox", { name: "ชื่อเมนู" }).fill("ไก่ทอดหาดใหญ่");
  await page.getByRole("dialog").getByRole("button", { name: "ผัด ทอด" }).click();
  await button(page, "บันทึก").click();
  await expect(button(page, "แก้ไขไก่ทอดหาดใหญ่")).toBeVisible();

  await tab(page, "ชุด").click();
  await button(page, "สร้างชุด").first().click();
  await page.getByRole("textbox", { name: "ชื่อชุด" }).fill("มื้อเย็น");
  await page.getByRole("checkbox", { name: "ไก่ทอดหาดใหญ่" }).check();
  await button(page, "บันทึก").click();
  await button(page, "สุ่มจากชุดมื้อเย็น").click();
  await spin(page);
  await expect(heading(page)).toHaveText("ไก่ทอดหาดใหญ่");
});

test("สำรองข้อมูล เปลี่ยนค่า แล้วกู้คืนได้เหมือนเดิม", async ({ page }) => {
  await openHome(page);
  await spin(page);
  await button(page, "เอาอันนี้").click();
  await expect(page.getByRole("status")).toContainText("บันทึกแล้ว");
  await tab(page, "ตั้งค่า").click();
  await pick(page, "radio", "ชาไทย");
  await button(page, "บันทึกไฟล์สำรอง").click();
  const downloading = page.waitForEvent("download");
  await button(page, "บันทึกไฟล์").click();
  const file = await downloading;
  expect(file.suggestedFilename()).toMatch(/^thai-menu-backup-\d{4}-\d{2}-\d{2}\.json$/);

  await pick(page, "radio", "เผือก");
  await button(page, /^ประวัติ/).click();
  await button(page, /^ลบ /).click();
  await expect(page.getByRole("list", { name: "มื้อที่บันทึกไว้" })).toHaveCount(0);
  await page.keyboard.press("Escape");

  await page.getByLabel("กู้คืนจากไฟล์").setInputFiles(await file.path());
  await button(page, "แทนที่").click();
  await expect(page.getByText("กู้คืนข้อมูลแล้ว")).toBeVisible();
  await expect(button(page, /^ประวัติ/)).toContainText("1 มื้อ");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "tea");
});
