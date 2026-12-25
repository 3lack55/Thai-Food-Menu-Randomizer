import type { Page } from "@playwright/test";
import { button, expect, heading, openHome, openWelcome, pick, spin, tab, test } from "./app";

// จอเล็กที่สุดที่รองรับ จอเล็กของ iPhone ที่มีแถบ Safari และจอทั่วไป
const SIZES = [{ width: 360, height: 640 }, { width: 375, height: 548 }, { width: 393, height: 780 }];

// ปุ่มที่กดได้ต้องไม่เล็กกว่า 44 x 44 px และหน้าต้องไม่เลื่อนไปด้านข้าง
async function check(page: Page, screen: string, title?: string) {
  if (title) await expect(heading(page)).toHaveText(title);
  const found = await page.evaluate(() => {
    const small = [...document.querySelectorAll("button, select, summary, label:has(input), input:not(label input)")]
      .filter((element) => element.checkVisibility())
      .map((element) => ({ name: element.getAttribute("aria-label") ?? element.textContent, box: element.getBoundingClientRect() }))
      .filter(({ box }) => box.width < 43.5 || box.height < 43.5)
      .map(({ name, box }) => `${name} ${Math.round(box.width)}x${Math.round(box.height)}`);
    const wide = [...document.querySelectorAll("html, main, dialog[open], dialog[open] *")]
      .filter((element) => element.scrollWidth > element.clientWidth + 1 && getComputedStyle(element).overflowX !== "visible")
      .map((element) => `${element.tagName}.${element.className} ${element.scrollWidth}>${element.clientWidth}`);
    return { small, wide };
  });
  expect(found, screen).toEqual({ small: [], wide: [] });
}

for (const size of SIZES) {
  test(`ทุกหน้าพอดีจอ ${size.width} x ${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await openWelcome(page);
    await check(page, "หน้าถามครั้งแรก");
    await button(page, "ข้ามไปก่อน").click();
    await expect(button(page, "สุ่มให้เลย")).toBeInViewport({ ratio: 1 });
    // กระบอกจบตรงขอบกรอบพอดี WebKit ปัดเศษพิกเซลจึงวัดได้ 0.995 ทั้งที่ไม่ถูกตัด
    await expect(page.locator(".cup")).toBeInViewport({ ratio: 0.99 });
    await check(page, "สุ่ม");
    await spin(page);
    await expect(button(page, "เอาอันนี้")).toBeInViewport({ ratio: 1 });
    await check(page, "ผล");
    await tab(page, "เมนู").click();
    await check(page, "เมนู", "เมนู");
    await button(page, "เพิ่มเมนู").click();
    await page.getByText("รายละเอียดเพิ่มเติม").click();
    await check(page, "เพิ่มเมนู");
    await page.keyboard.press("Escape");
    await tab(page, "ชุด").click();
    await check(page, "ชุด", "ชุดเมนู");
    await tab(page, "ตั้งค่า").click();
    await check(page, "ตั้งค่า", "ตั้งค่า");
    await button(page, /^ไม่กินสิ่งนี้/).click();
    await page.getByRole("group", { name: "ไข่", exact: true }).getByRole("button", { name: "แพ้" }).click();
    await check(page, "ไม่กินสิ่งนี้");
  });
}

test("โหมดมืดและสีที่เลือกอยู่ครบตั้งแต่ภาพแรกหลังเปิดใหม่", async ({ page }) => {
  await openHome(page);
  await expect(page.locator("html")).toHaveAttribute("data-mode", "light");
  await tab(page, "ตั้งค่า").click();
  await pick(page, "checkbox", "โหมดมืด");
  await pick(page, "radio", "นมเย็น");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "pink");
  // จดค่าตอนที่ body เริ่มมีตัวตน ซึ่งโค้ดของแอปยังไม่ทำงาน
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      observer.disconnect();
      Object.assign(window, { first: { ...document.documentElement.dataset } });
    }).observe(document, { childList: true, subtree: true });
  });
  await page.reload();
  expect(await page.evaluate(() => (window as unknown as { first: unknown }).first)).toEqual({ theme: "pink", mode: "dark" });
});
