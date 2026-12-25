import { button, expect, heading, isPhone, openHome, spin, tab, test } from "./app";

test("ปิดเน็ตแล้วเปิดใหม่ ใช้ได้ทุกแท็บ ภาพและตัวอักษรครบ", async ({ page, context }) => {
  test.skip(isPhone(test.info().project.name), "ตรวจบน iPhone เครื่องจริง Playwright รองรับ service worker เฉพาะ Chromium");
  await openHome(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  const online: string[] = [];
  page.on("response", (response) => {
    if (!response.fromServiceWorker() && response.url().startsWith("http")) online.push(response.url());
  });
  await page.reload();
  await expect(heading(page)).toHaveText("วันนี้กินอะไรดี");
  expect(await page.evaluate(() => [...document.images].filter((image) => image.naturalWidth === 0).length)).toBe(0);
  expect(await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check("16px Anuphan", "กิน"); })).toBe(true);
  await spin(page);
  await button(page, "เอาอันนี้").click();
  await expect(page.getByRole("status")).toContainText("บันทึกแล้ว");
  await tab(page, "เมนู").click();
  await expect(page.locator(".menu-row svg.food-art")).toHaveCount(82);
  await tab(page, "ชุด").click();
  await expect(heading(page)).toHaveText("ชุดเมนู");
  await tab(page, "ตั้งค่า").click();
  await expect(button(page, /^ประวัติ/)).toContainText("1 มื้อ");
  expect(online).toEqual([]);
});
