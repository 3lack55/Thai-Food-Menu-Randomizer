// ไฟล์ที่เบราว์เซอร์ใช้ตอนติดตั้ง
import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { installedTheme } from "./appearance";
import { THEMES } from "./domain/types";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
type Manifest = { start_url: string; icons: { src: string }[] };
const manifest = (theme: string) => JSON.parse(read(`../public/manifest-${theme}.webmanifest`)) as Manifest;

test.each([...THEMES])("%s มีไอคอนครบ และเปิดแอปครั้งแรกเป็นสีนั้น", (theme) => {
  const { start_url, icons } = manifest(theme);
  expect(installedTheme(start_url.slice(1))).toBe(theme);
  expect(icons).toHaveLength(3);
  for (const { src } of icons) expect(src).toMatch(new RegExp(`^/icons/${theme}-`));
  for (const file of [...icons.map(({ src }) => src), `/icons/${theme}.svg`, `/icons/${theme}-apple-180.png`]) {
    expect(existsSync(new URL(`../public${file}`, import.meta.url)), file).toBe(true);
  }
});
test("ทุกสีเป็นแอปเดียวกัน ต่างแค่ไอคอนและสีเริ่มต้น", () => {
  const rest = (theme: string) => ({ ...manifest(theme), start_url: "", icons: [] });
  expect(rest("pandan")).toMatchObject({ id: "/", scope: "/", name: "วันนี้กินอะไรดี", short_name: "กินอะไรดี", display: "standalone" });
  for (const theme of THEMES) expect(rest(theme)).toEqual(rest("pandan"));
});
test("ที่อยู่ที่ไม่มีสีหรือสีไม่มีจริง ใช้ค่าเริ่มต้น", () => {
  expect(installedTheme("")).toBeUndefined();
  expect(installedTheme("?theme=blue")).toBeUndefined();
});
