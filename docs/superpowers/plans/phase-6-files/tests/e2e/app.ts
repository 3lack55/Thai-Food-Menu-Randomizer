import { expect, test as base, type Page } from "@playwright/test";

export const isPhone = (project: string) => project === "iphone";

// ทำให้เบราว์เซอร์บนคอมพิวเตอร์ตอบเหมือน Safari บน iPhone ที่ยังไม่ได้ติดตั้งแอป
function actLikeIphone() {
  Object.defineProperty(navigator, "standalone", { value: false });
  Object.defineProperty(window, "DeviceMotionEvent", {
    value: class extends Event {
      static async requestPermission() {
        // Playwright ทำให้ userActivation เป็นจริงตั้งแต่เปิดหน้า จึงดูจากเหตุการณ์ที่กำลังทำงานแทน
        if (window.event?.type !== "click") throw new DOMException("ต้องแตะก่อน", "NotAllowedError");
        return "granted";
      }
    },
  });
}

// ทุกเทสต์ต้องไม่มี error และไม่เรียกเว็บอื่น
export const test = base.extend({
  page: async ({ page, baseURL }, provide, { project }) => {
    const problems: string[] = [];
    if (isPhone(project.name)) await page.addInitScript(actLikeIphone);
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    page.context().on("request", (request) => {
      const { protocol, origin } = new URL(request.url());
      if (protocol.startsWith("http") && origin !== baseURL) problems.push(`เรียกเว็บอื่น: ${request.url()}`);
    });
    await provide(page);
    expect(problems).toEqual([]);
  },
});
export { expect };

export const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" });
export const tab = (page: Page, name: string) => page.getByRole("navigation", { name: "เมนูหลัก" }).getByRole("button", { name, exact: true });
export const heading = (page: Page) => page.getByRole("heading", { level: 1 });

// ผ่านหน้าแนะนำติดตั้งของ iPhone ไปถึงหน้าถามเรื่องอาหาร
export async function openWelcome(page: Page) {
  await page.goto("/");
  if (isPhone(test.info().project.name)) {
    await expect(heading(page)).toHaveText("ติดตั้งลงหน้าจอโฮมก่อน");
    await button(page, "ใช้ในเบราว์เซอร์ต่อ").click();
  }
  await expect(heading(page)).toHaveText("มีอะไรที่แพ้หรือไม่ชอบไหม");
}
export async function openHome(page: Page) {
  await openWelcome(page);
  await button(page, "ข้ามไปก่อน").click();
  await expect(heading(page)).toHaveText("วันนี้กินอะไรดี");
}
// แอปบันทึกลงฐานข้อมูลก่อนแล้วจึงเปลี่ยนติ๊ก check() ของ Playwright ไม่รอ จึงใช้ click แล้วรอผลเอง
export async function pick(page: Page, role: "checkbox" | "radio", name: string) {
  const input = page.getByRole(role, { name });
  await input.click();
  await expect(input).toBeChecked();
}
export async function spin(page: Page) {
  await button(page, "สุ่มให้เลย").click();
  await expect(button(page, "เอาอันนี้")).toBeVisible();
}
