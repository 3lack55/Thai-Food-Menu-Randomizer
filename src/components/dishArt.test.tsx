import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { SEED_MENUS } from "../data/seedMenus";
import type { Protein } from "../domain/types";
import { makeMenu } from "../domain/testFixtures";
import { button, named, openApp, title } from "../test/openApp";
import { DishArt } from "./DishArt";

afterEach(cleanup);
const draw = (name: string, protein?: Protein, addOn?: string) => {
  const menu = SEED_MENUS.find((seed) => seed.name === name)!;
  return render(<DishArt menu={menu} protein={protein} addOn={addOn} />).container.innerHTML;
};

describe("ภาพอาหาร", () => {
  test("เมนูตั้งต้นทุกเมนูมีภาพของตัวเอง ไม่ซ้ำกัน", () => {
    const pictures = SEED_MENUS.map((menu) => {
      const { container } = render(<DishArt menu={menu} />);
      expect(container.querySelector<SVGElement>("svg")!.dataset.picture).toBe(menu.name);
      return container.querySelector("svg")!.innerHTML;
    });
    expect(new Set(pictures).size).toBe(SEED_MENUS.length);
    expect(pictures.join("")).not.toMatch(/NaN|undefined/);
  });
  test("เนื้อที่เลือกได้ทุกแบบทำให้ภาพต่างกัน", () => {
    for (const { name, proteinOptions } of SEED_MENUS) {
      const drawings = proteinOptions.map((protein) => draw(name, protein));
      expect(new Set(drawings).size, name).toBe(proteinOptions.length);
    }
  });
  test("ของเพิ่มทุกอย่างของเมนูตั้งต้นขึ้นในภาพ", () => {
    for (const { name, addOns } of SEED_MENUS) {
      const drawings = addOns.map((addOn) => draw(name, undefined, addOn.name));
      expect(new Set([draw(name), ...drawings]).size, name).toBe(addOns.length + 1);
    }
  });
  test("ของเพิ่มที่ผู้ใช้ตั้งเองและไม่มีภาพ ไม่ทำให้พัง", () => {
    expect(draw("ข้าวผัด", "pork", "ชีสยืด")).toBe(draw("ข้าวผัด", "pork"));
    expect(draw("ข้าวผัด", "pork", "constructor")).toBe(draw("ข้าวผัด", "pork"));
  });
});

describe("ภาพในแอป", () => {
  const shown = () => document.querySelector(".result .food-art")!.innerHTML;
  test("หน้าผลใช้เนื้อและของเพิ่มที่สุ่มได้", async () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    const menu = makeMenu({ name: "ข้าวผัด", proteinOptions: ["pork", "shrimp"], addOns: [{ name: "แคบหมู", contains: ["pork"] }] });
    let roll = 0.99;
    const { db, user } = await openApp({ menus: [menu], rng: () => roll });
    await user.click(button("สุ่มให้เลย"));
    const shrimp = shown();
    await user.click(button("เริ่มใหม่"));
    roll = 0;
    await user.click(button("สุ่มให้เลย"));
    const pork = shown();
    cleanup();
    const art = (protein: Protein, addOn?: string) =>
      render(<DishArt menu={menu} protein={protein} addOn={addOn} />).container.querySelector("svg")!.innerHTML;
    expect([art("shrimp"), art("shrimp", "แคบหมู")]).toContain(shrimp);
    expect(pork).toBe(art("pork", "แคบหมู"));
    vi.restoreAllMocks();
    await db.delete();
  });
  test("รายการเมนูแสดงภาพของแต่ละเมนู", async () => {
    const { db, user } = await openApp({ menus: named("ไก่ย่าง", "ส้มตำไทย") });
    await user.click(button("เมนู"));
    expect(title()).toBe("เมนู");
    for (const name of ["ไก่ย่าง", "ส้มตำไทย"]) {
      expect(button(`แก้ไข${name}`).querySelector<SVGElement>(".food-art")!.dataset.picture).toBe(name);
    }
    await db.delete();
  });
});
