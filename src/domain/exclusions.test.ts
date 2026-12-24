// src/domain/exclusions.test.ts
import { describe, expect, test } from "vitest";
import { applyExclusions } from "./exclusions";
import { makeMenu } from "./testFixtures";
import type { Exclusion, Ingredient, Seasoning } from "./types";

const allergy = (ingredient: Ingredient, allowedSeasonings: Seasoning[] = []): Exclusion => ({
  target: { kind: "builtin", ingredient }, level: "allergy", allowedSeasonings,
});
const dislike = (ingredient: Ingredient): Exclusion => ({
  target: { kind: "builtin", ingredient }, level: "dislike", allowedSeasonings: [],
});
const status = (menu: Parameters<typeof makeMenu>[0], exclusions: Exclusion[]) =>
  applyExclusions(makeMenu(menu), exclusions).status;

describe("applyExclusions", () => {
  test("ไม่มีรายการไม่กิน คงตัวเลือกเดิมครบ", () => {
    const menu = makeMenu({ proteinOptions: ["pork", "chicken"], spiceOptions: [1, 2] });
    expect(applyExclusions(menu, [])).toEqual({
      status: "ok",
      candidate: { menu, proteins: ["pork", "chicken"], spices: [1, 2], addOns: [] },
    });
  });

  test("ส่วนผสมใน contains ตัดทั้งเมนู", () => {
    expect(status({ contains: ["peanut"] }, [dislike("peanut")])).toBe("blocked");
  });

  test("เนื้อและของเพิ่ม ตัดเฉพาะตัวเลือกนั้น", () => {
    const egg = { name: "ไข่ดาว", contains: ["egg" as const] };
    const pork = { name: "กากหมู", contains: ["pork" as const] };
    const result = applyExclusions(
      makeMenu({ proteinOptions: ["pork", "crispy_pork", "chicken"], addOns: [egg, pork] }),
      [dislike("pork")],
    );
    expect(result).toMatchObject({ status: "ok", candidate: { proteins: ["chicken"], addOns: [egg] } });
  });

  test("เนื้อถูกตัดจนหมด ตัดทั้งเมนู", () => {
    expect(status({ proteinOptions: ["pork", "crispy_pork"] }, [dislike("pork")])).toBe("blocked");
  });

  test("ไม่เคยระบุเนื้อ ไม่ถือว่าเนื้อถูกตัดหมด", () => {
    expect(status({ proteinOptions: [] }, [dislike("pork")])).toBe("ok");
  });

  test("แพ้กุ้งตัดกะปิ แต่ไม่ชอบกุ้งไม่ตัด", () => {
    expect(status({ contains: ["shrimp_paste"] }, [allergy("shrimp")])).toBe("blocked");
    expect(status({ contains: ["shrimp_paste"] }, [dislike("shrimp")])).toBe("ok");
  });

  test("ปลดกะปิแล้วเมนูกะปิกลับมา แต่กุ้งยังถูกตัด", () => {
    const exclusions = [allergy("shrimp", ["shrimp_paste"])];
    expect(status({ contains: ["shrimp_paste"] }, exclusions)).toBe("ok");
    expect(status({ contains: ["shrimp"] }, exclusions)).toBe("blocked");
  });

  test.each([
    ["fish", "fish_sauce"], ["fish", "fermented_fish"], ["mollusc", "oyster_sauce"],
    ["soy", "soy_sauce"], ["wheat", "soy_sauce"],
  ] as const)("แพ้ %s ตัด %s", (ingredient, seasoning) => {
    expect(status({ contains: [seasoning] }, [allergy(ingredient)])).toBe("blocked");
  });

  test("ปลดซีอิ๊วจากรายการแพ้ถั่วเหลือง ไม่ปลดจากรายการแพ้แป้งสาลี", () => {
    const exclusions = [allergy("soy", ["soy_sauce"]), allergy("wheat")];
    expect(status({ contains: ["soy_sauce"] }, exclusions)).toBe("blocked");
  });

  test("ไม่ชอบปลาร้า ไม่กระทบเมนูปลา", () => {
    expect(status({ contains: ["fermented_fish"] }, [dislike("fermented_fish")])).toBe("blocked");
    expect(status({ contains: ["fish"] }, [dislike("fermented_fish")])).toBe("ok");
  });

  test("ตั้งทั้งแพ้และไม่ชอบ ใช้กฎที่เข้มกว่า ไม่ว่าเรียงอย่างไร", () => {
    const menu = { contains: ["shrimp_paste" as const] };
    expect(status(menu, [allergy("shrimp"), dislike("shrimp")])).toBe("blocked");
    expect(status(menu, [dislike("shrimp"), allergy("shrimp")])).toBe("blocked");
  });

  test("สิ่งที่พิมพ์เพิ่มเอง ตัดเฉพาะเมนูที่ติดแท็ก", () => {
    const custom: Exclusion = {
      target: { kind: "custom", customId: "c1" }, level: "allergy", allowedSeasonings: [],
    };
    expect(status({ customContains: ["c1"] }, [custom])).toBe("blocked");
    expect(status({ customContains: ["c2"] }, [custom])).toBe("ok");
  });

  test("ยังไม่ระบุส่วนผสม: แพ้ตัด ไม่ชอบไม่ตัด", () => {
    const menu = { ingredientsKnown: false };
    expect(status(menu, [allergy("shrimp")])).toBe("unverified");
    expect(status(menu, [dislike("shrimp")])).toBe("ok");
    expect(status(menu, [])).toBe("ok");
  });

  test("ยังไม่ระบุส่วนผสมแต่มีของต้องห้ามแน่ ๆ นับเป็น blocked", () => {
    expect(status({ ingredientsKnown: false, contains: ["shrimp"] }, [allergy("shrimp")])).toBe("blocked");
  });
});
