import type { Page } from "@playwright/test";
import { button, expect, heading, isPhone, openHome, openWelcome, spin, tab, test } from "./app";

test("เปิดครั้งแรก ตั้งสิ่งที่แพ้ สุ่ม รับเมนู แล้วเปิดใหม่ข้อมูลยังอยู่", async ({ page }) => {
  await openWelcome(page);
  await page.getByRole("group", { name: "ไข่", exact: true }).getByRole("button", { name: "แพ้" }).click();
  await button(page, "เริ่มใช้แอป").click();
  await expect(button(page, /^ตัดออก \d+ เมนู$/)).toBeVisible();
  await spin(page);
  const menu = await heading(page).innerText();
  await button(page, "เอาอันนี้").click();
  await expect(page.getByRole("status")).toContainText("บันทึกแล้ว");

  await page.reload();
  await expect(heading(page)).toHaveText("วันนี้กินอะไรดี");
  await expect(page.getByText("พักอยู่ 1")).toBeVisible();
  await tab(page, "ตั้งค่า").click();
  await expect(button(page, /^ไม่กินสิ่งนี้/)).toContainText("1 อย่าง");
  await button(page, /^ประวัติ/).click();
  await expect(page.getByRole("list", { name: "มื้อที่บันทึกไว้" })).toContainText(menu);
});

test("ขอใหม่ได้ 3 ครั้ง ไม่มีเมนูซ้ำ แล้วปุ่มหายไป", async ({ page }) => {
  await openHome(page);
  await spin(page);
  const seen = [await heading(page).innerText()];
  for (const left of [3, 2, 1]) {
    await button(page, `ขอใหม่ (เหลือ ${left})`).click();
    await expect(button(page, "เอาอันนี้")).toBeVisible();
    seen.push(await heading(page).innerText());
  }
  expect(new Set(seen).size).toBe(4);
  await expect(button(page, /^ขอใหม่/)).toHaveCount(0);
});

// ส่งค่าเซนเซอร์แทนการเขย่าเครื่อง 4 รอบต่อวินาที
async function startShaking(page: Page) {
  await page.evaluate(() => {
    const timer = setInterval(() => {
      const x = 20 * Math.sin((2 * Math.PI * 4 * performance.now()) / 1000);
      dispatchEvent(Object.assign(new Event("devicemotion"), { accelerationIncludingGravity: { x, y: 5, z: 8.4 } }));
    }, 16);
    addEventListener("stop-shaking", () => clearInterval(timer), { once: true });
  });
}
const stopShaking = (page: Page) => page.evaluate(() => dispatchEvent(new Event("stop-shaking")));

test("เขย่าแล้วเลิก กระบอกหดกลับ เขย่าต่อเนื่องแล้วไม้ตกและได้ผล", async ({ page }) => {
  await openHome(page);
  const ask = button(page, "เปิดการเขย่า");
  if (isPhone(test.info().project.name)) await ask.click();
  await expect(ask).toHaveCount(0);

  const full = page.locator(".stage.full");
  await startShaking(page);
  await expect(full).toBeVisible();
  await stopShaking(page);
  await expect(full).toHaveCount(0);
  await expect(heading(page)).toHaveText("วันนี้กินอะไรดี");

  await startShaking(page);
  await expect(button(page, "เอาอันนี้")).toBeVisible({ timeout: 8000 });
  await stopShaking(page);
});

test("ลากกระบอกกลับไปมาแล้วไม้ตกและได้ผล", async ({ page }) => {
  await openHome(page);
  const box = (await page.locator(".stage").boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  // ต้องลากไม่เกิน 5 วินาที เผื่อไว้ให้เครื่องช้า
  for (let swing = 0; swing < 60 && (await page.locator(".stage.dropping").count()) === 0; swing++) {
    await page.mouse.move(swing % 2 ? x : x + 90, y, { steps: 6 });
    await page.waitForTimeout(100);
  }
  await page.mouse.up();
  await expect(button(page, "เอาอันนี้")).toBeVisible();
});
