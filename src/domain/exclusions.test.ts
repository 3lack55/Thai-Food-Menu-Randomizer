// src/domain/exclusions.test.ts
import { describe, expect, test } from "vitest";
import { applyExclusions } from "./exclusions";
import { allergy, dislike, makeMenu, reason } from "./testFixtures";
import type { CutReason, Exclusion, Hazard, MenuItem } from "./types";

const check = (menu: Partial<MenuItem>, exclusions: Exclusion[]) => applyExclusions(makeMenu(menu), exclusions);
const reasons = (menu: Partial<MenuItem>, exclusions: Exclusion[]): CutReason[] => {
  const result = check(menu, exclusions);
  return result.status === "cut" ? result.reasons : [];
};
const hazards = (menu: Partial<MenuItem>, exclusions: Exclusion[]): Hazard[] =>
  reasons(menu, exclusions).map(({ hazard }) => hazard);
const candidate = (menu: Partial<MenuItem>, exclusions: Exclusion[]) => {
  const result = check(menu, exclusions);
  if (result.status === "cut") throw new Error(`cut: ${JSON.stringify(result.reasons)}`);
  return result.candidate;
};
const custom = (level: Exclusion["level"]): Exclusion => ({
  ...allergy("pork"), target: { kind: "custom", customId: "c1" }, level,
});

describe("สิ่งที่มีแน่", () => {
  test("ไม่มีรายการไม่กิน คงตัวเลือกเดิมครบ", () => {
    const menu = makeMenu({ proteinOptions: ["pork", "chicken"], spiceOptions: [1, 2], mayContain: ["peanut"] });
    expect(applyExclusions(menu, [])).toEqual({
      status: "ok",
      candidate: { menu, proteins: ["pork", "chicken"], spices: [1, 2], addOns: [], warnings: [] },
    });
  });
  test("อยู่ใน contains ตัดทั้งเมนู ทั้งแพ้และไม่ชอบ", () => {
    expect(hazards({ contains: ["peanut"] }, [dislike("peanut")])).toEqual(["peanut"]);
    expect(hazards({ contains: ["peanut"] }, [allergy("peanut", { onMayContain: "ask" })])).toEqual(["peanut"]);
  });
  test("เนื้อและของเพิ่ม ตัดเฉพาะตัวเลือกนั้น", () => {
    const egg = { name: "ไข่ดาว", contains: ["egg" as const] };
    const pork = { name: "กากหมู", contains: ["pork" as const] };
    const menu = { proteinOptions: ["pork" as const, "crispy_pork" as const, "chicken" as const], addOns: [egg, pork] };
    expect(candidate(menu, [dislike("pork")])).toMatchObject({ proteins: ["chicken"], addOns: [egg], warnings: [] });
  });
  test("เนื้อถูกตัดจนหมด ตัดทั้งเมนู", () => {
    expect(hazards({ proteinOptions: ["pork", "crispy_pork"] }, [dislike("pork")])).toEqual([
      "protein:pork", "protein:crispy_pork",
    ]);
  });
  test("ไม่เคยระบุเนื้อ ไม่ถือว่าเนื้อถูกตัดหมด", () => {
    expect(candidate({ proteinOptions: [] }, [dislike("pork")]).proteins).toEqual([]);
  });
  test("สิ่งที่พิมพ์เพิ่มเอง ตัดเฉพาะเมนูที่ติดแท็ก", () => {
    expect(hazards({ customContains: ["c1"] }, [custom("allergy")])).toEqual(["custom:c1"]);
    expect(hazards({ customContains: ["c1"] }, [custom("dislike")])).toEqual(["custom:c1"]);
    expect(hazards({ customContains: ["c2"] }, [custom("allergy")])).toEqual([]);
  });
});

describe("เครื่องปรุง", () => {
  test("แพ้กุ้งตัดกะปิ แต่ไม่ชอบกุ้งไม่ตัด", () => {
    expect(hazards({ contains: ["shrimp_paste"] }, [allergy("shrimp")])).toEqual(["shrimp_paste"]);
    expect(hazards({ contains: ["shrimp_paste"] }, [dislike("shrimp")])).toEqual([]);
  });
  test("ปลดกะปิแล้วเมนูกะปิกลับมา แต่กุ้งยังถูกตัด", () => {
    const exclusions = [allergy("shrimp", { allowedSeasonings: ["shrimp_paste"] })];
    expect(hazards({ contains: ["shrimp_paste"] }, exclusions)).toEqual([]);
    expect(hazards({ contains: ["shrimp"] }, exclusions)).toEqual(["shrimp"]);
  });
  test.each([
    ["fish", "fish_sauce"], ["fish", "fermented_fish"], ["mollusc", "oyster_sauce"],
    ["soy", "soy_sauce"], ["wheat", "soy_sauce"],
  ] as const)("แพ้ %s ตัด %s", (ingredient, seasoning) => {
    expect(hazards({ contains: [seasoning] }, [allergy(ingredient)])).toEqual([seasoning]);
  });
  test("ปลดซีอิ๊วจากรายการแพ้ถั่วเหลือง ไม่ปลดจากรายการแพ้แป้งสาลี", () => {
    const exclusions = [allergy("soy", { allowedSeasonings: ["soy_sauce"] }), allergy("wheat")];
    expect(hazards({ contains: ["soy_sauce"] }, exclusions)).toEqual(["soy_sauce"]);
  });
  test("ไม่ชอบปลาร้า ไม่กระทบเมนูปลา", () => {
    expect(hazards({ contains: ["fermented_fish"] }, [dislike("fermented_fish")])).toEqual(["fermented_fish"]);
    expect(hazards({ contains: ["fish"] }, [dislike("fermented_fish")])).toEqual([]);
  });
});

describe("สิ่งที่ต้องถามร้าน", () => {
  const menu = { mayContain: ["peanut" as const, "shrimp_paste" as const] };
  const ask = { onMayContain: "ask" as const };
  test("แพ้แบบตัดออกก่อน ตัดเมนู", () => {
    expect(hazards(menu, [allergy("peanut")])).toEqual(["peanut"]);
  });
  test("แพ้แบบถามร้าน และไม่ชอบ ไม่ตัดแต่เตือน", () => {
    const warnings = [{ kind: "ask", hazard: "peanut" }];
    expect(candidate(menu, [allergy("peanut", ask)]).warnings).toEqual(warnings);
    expect(candidate(menu, [dislike("peanut")]).warnings).toEqual(warnings);
  });
  test("เครื่องปรุงใช้กฎเดียวกับสิ่งที่แพ้", () => {
    expect(hazards(menu, [allergy("shrimp")])).toEqual(["shrimp_paste"]);
    expect(candidate(menu, [allergy("shrimp", ask)]).warnings).toEqual([{ kind: "ask", hazard: "shrimp_paste" }]);
    expect(candidate(menu, [dislike("shrimp")]).warnings).toEqual([]);
  });
  test("ตั้งหลายรายการชนกัน ใช้กฎที่เข้มกว่า ไม่ว่าเรียงอย่างไร", () => {
    const pairs = [[allergy("peanut"), dislike("peanut")], [allergy("peanut", ask), allergy("peanut")]];
    for (const pair of pairs) {
      expect(hazards(menu, pair)).toEqual(["peanut"]);
      expect(hazards(menu, [...pair].reverse())).toEqual(["peanut"]);
    }
  });
});

describe("เมนูที่ยังไม่ระบุส่วนผสม", () => {
  const menu = { ingredientsKnown: false };
  test("แพ้ตัดเสมอแม้เลือกถามร้าน ไม่ชอบไม่ตัด", () => {
    expect(hazards(menu, [allergy("shrimp", { onMayContain: "ask" })])).toEqual(["unverified:shrimp"]);
    expect(hazards(menu, [custom("allergy")])).toEqual(["unverified:custom:c1"]);
    expect(hazards(menu, [dislike("shrimp")])).toEqual([]);
  });
  test("ยืนยันแล้วแต่เพิ่มสิ่งที่แพ้ใหม่ ต้องถูกตัดอีกครั้ง", () => {
    const confirmed: Partial<MenuItem> = { ...menu, confirmedSafe: [reason("unverified:shrimp")] };
    expect(hazards(confirmed, [allergy("shrimp")])).toEqual([]);
    expect(hazards(confirmed, [allergy("shrimp"), allergy("peanut")])).toEqual(["unverified:peanut"]);
  });
});

describe("ยืนยันว่ากินได้", () => {
  test("กลับมาเฉพาะเหตุผลที่ยืนยัน เหตุผลใหม่ยังตัด", () => {
    const menu: Partial<MenuItem> = { contains: ["fish_sauce"], mayContain: ["peanut"], confirmedSafe: [reason("peanut")] };
    expect(hazards(menu, [allergy("peanut")])).toEqual([]);
    expect(hazards(menu, [allergy("peanut"), allergy("fish")])).toEqual(["fish_sauce"]);
  });
  test("ผลลัพธ์ยังเตือน: มีแน่บอกว่ายืนยันแล้ว ไม่แน่ยังให้ถามร้าน", () => {
    const menu: Partial<MenuItem> = {
      contains: ["fish_sauce"], mayContain: ["peanut"], confirmedSafe: [reason("peanut"), reason("fish_sauce")],
    };
    expect(candidate(menu, [allergy("peanut"), allergy("fish")]).warnings).toEqual([
      { kind: "ask", hazard: "peanut" }, { kind: "confirmed", hazard: "fish_sauce" },
    ]);
  });
  test("ยืนยันกุ้งที่ผสมในเมนู ไม่ได้แปลว่ากินกุ้งเป็นเนื้อหลักหรือของเพิ่มได้", () => {
    const menu: Partial<MenuItem> = {
      proteinOptions: ["shrimp", "chicken"], addOns: [{ name: "กุ้ง", contains: ["shrimp"] }],
      contains: ["shrimp"], confirmedSafe: [reason("shrimp")],
    };
    expect(candidate(menu, [allergy("shrimp")])).toMatchObject({ proteins: ["chicken"], addOns: [] });
    expect(hazards(menu, [allergy("shrimp"), dislike("chicken")])).toEqual(["protein:shrimp", "protein:chicken"]);
  });
  test("บอกระดับและความแน่นอนของแต่ละเหตุผล", () => {
    const menu: Partial<MenuItem> = { proteinOptions: ["fish"], contains: ["egg"], mayContain: ["peanut"], customContains: ["c1"] };
    expect(reasons(menu, [allergy("fish"), dislike("egg"), allergy("peanut"), custom("dislike")])).toEqual([
      reason("egg", { level: "dislike" }), reason("custom:c1", { level: "dislike" }), reason("protein:fish"),
      reason("peanut", { certain: false }),
    ]);
    expect(reasons(menu, [dislike("egg"), allergy("egg"), custom("allergy"), custom("dislike")])).toEqual([
      reason("egg"), reason("custom:c1"),
    ]);
  });
  test("ยืนยันตอนไม่ชอบ แล้วเปลี่ยนเป็นแพ้ ต้องถูกตัดอีกครั้ง", () => {
    const cases: [Partial<MenuItem>, (level: Exclusion["level"]) => Exclusion][] = [
      [{ contains: ["peanut"] }, (level) => allergy("peanut", { level })],
      [{ proteinOptions: ["shrimp"] }, (level) => allergy("shrimp", { level })],
      [{ customContains: ["c1"] }, custom],
    ];
    for (const [menu, exclusion] of cases) {
      const asDislike = { ...menu, confirmedSafe: reasons(menu, [exclusion("dislike")]) };
      expect(check(asDislike, [exclusion("dislike")]).status).toBe("ok");
      expect(check(asDislike, [exclusion("allergy")]).status).toBe("cut");
      const asAllergy = { ...menu, confirmedSafe: reasons(menu, [exclusion("allergy")]) };
      expect(check(asAllergy, [exclusion("dislike")]).status).toBe("ok");
    }
  });
  test("ยืนยันตอนบางร้านใส่ แล้วแก้แท็กเป็นมีแน่ ต้องถูกตัดอีกครั้ง", () => {
    const confirmedSafe = reasons({ mayContain: ["peanut"] }, [allergy("peanut")]);
    expect(hazards({ mayContain: ["peanut"], confirmedSafe }, [allergy("peanut")])).toEqual([]);
    expect(hazards({ contains: ["peanut"], confirmedSafe }, [allergy("peanut")])).toEqual(["peanut"]);
  });
  test("อยู่ทั้งสองกลุ่ม ให้ถือว่ามีแน่และบอกครั้งเดียว", () => {
    expect(reasons({ contains: ["peanut"], mayContain: ["peanut"] }, [allergy("peanut")])).toEqual([reason("peanut")]);
  });
  test("ยืนยันทุกเหตุผลที่แสดง แล้วเมนูต้องกลับมา", () => {
    const menu: Partial<MenuItem> = {
      proteinOptions: ["fish", "shrimp"], contains: ["fish_sauce", "peanut"], mayContain: ["shrimp_paste", "egg"],
      customContains: ["c1"], ingredientsKnown: false,
    };
    const exclusions = [allergy("fish"), allergy("shrimp"), allergy("egg"), dislike("peanut"), custom("allergy")];
    const confirmedSafe = reasons(menu, exclusions);
    expect(confirmedSafe).toHaveLength(11);
    expect(candidate({ ...menu, confirmedSafe }, exclusions).proteins).toEqual(["fish", "shrimp"]);
  });
});
