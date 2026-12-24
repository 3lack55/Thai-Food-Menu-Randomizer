# เฟส 2.5: ส่วนผสมที่ต้องถามร้าน Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**สถานะ:** เจ้าของอนุมัติแผนนี้และ[ตารางแท็กใหม่](../../seed-menu-tags.md)แล้ว ดำเนินการเสร็จแล้ว ตอนตรวจพบว่าการยืนยันไม่จำระดับและความแน่นอน จึงแก้เพิ่มหลังจบแผน ให้ยึดโค้ดและแผนหลักเป็นหลัก

**Goal:** กติกาแยกได้ว่าส่วนผสมไหนมีแน่และส่วนผสมไหนต้องถามร้าน บอกเหตุผลของทุกเมนูที่ถูกตัด และให้ผู้ใช้ยืนยันรายเมนูว่ากินได้

**Architecture:** `applyExclusions` ยังเป็นจุดเดียวที่ตัดสิน แต่คืนเหตุผล (`Hazard`) แทนคำว่า blocked และแนบคำเตือน (`Warning`) ไปกับเมนูที่ผ่าน `buildPool` และ `pick` ส่งต่อให้หน้าจอในเฟส 3 การยืนยันเก็บเป็นรายการเหตุผลในเมนู เหตุผลใหม่จึงไม่ถูกยืนยันไปด้วย

**Tech Stack:** เหมือนเฟส 2 ไม่เพิ่มแพ็กเกจ

**Spec:** [docs/thai-menu-randomizer-plan.md](../../thai-menu-randomizer-plan.md) หัวข้อ "ระดับแพ้กับไม่ชอบ", "บอกเหตุผลและให้ผู้ใช้ยืนยัน" และ "เฟส 2.5"

## Global Constraints

- ข้อความบนหน้าจอเป็นภาษาไทย ชื่อตัวแปรและไฟล์เป็นภาษาอังกฤษ
- ห้ามเพิ่มฟีเจอร์นอกรายการ หน้าจอของเรื่องนี้อยู่ในเฟส 3 และ 4
- ห้ามเขียนว่าเจ้าของแพ้หรือไม่กินอะไรลงในโค้ด เทสต์ เอกสาร หรือข้อความ commit
- แอปห้ามผ่อนรายการ "ไม่กินสิ่งนี้" เอง มีแต่ผู้ใช้ที่ยืนยันรายเมนูได้
- `src/domain/` ห้ามใช้ `Math.random`, `Date.now` หรือ import จาก `src/data/`
- ห้ามแก้เนื้อหาตารางแท็กให้ตรงกับโค้ด ถ้าคิดว่าแท็กผิดให้รายงานเจ้าของ
- ห้ามใส่ `Co-Authored-By` และห้ามนำแอปขึ้น GitHub Pages

## Review Focus

กรณีที่พลาดแล้วอาจทำให้คนแพ้ได้เมนูที่ไม่ควรได้ ทุกข้อมีเทสต์ใน Task 1

1. ยืนยันกุ้งที่ผสมในเมนู แล้วแอปสุ่มกุ้งเป็นเนื้อหลักหรือของเพิ่ม: ต้องไม่เกิด
2. ยืนยันเมนูที่ยังไม่ระบุส่วนผสม แล้วเพิ่มสิ่งที่แพ้ใหม่: ต้องถูกตัดอีกครั้ง
3. ตั้งสิ่งเดียวกันทั้ง "ตัดออกก่อน" และ "ถามร้าน": ใช้แบบตัดออก ไม่ว่าเรียงอย่างไร
4. ยืนยันครบแล้วไม่มีคำเตือนเลย: ผลลัพธ์ยังต้องเตือนให้ถามร้าน
5. ข้อมูลในเครื่องที่บันทึกก่อนมีช่องใหม่: เปิดต่อได้และได้ค่าเริ่มต้น

---

### Task 1: กติกาและข้อมูล

ชนิดข้อมูลเปลี่ยนพร้อมกันทั้งกติกาและเมนูตั้งต้น จึงอยู่ใน commit เดียวเพื่อให้ typecheck ผ่านทุก commit

**Files:**
- Modify: `src/domain/types.ts`, `src/domain/exclusions.ts`, `src/domain/pick.ts`, `src/domain/testFixtures.ts`, `src/data/seed.ts`, `src/data/schemas.ts`, `src/data/seedMenus.ts`, `src/data/tagDocument.ts`
- Replace: `docs/seed-menu-tags.md` ด้วย `docs/seed-menu-tags-next.md`
- Test: `src/domain/*.test.ts`, `src/data/seed.test.ts`, `src/data/seedMenus.test.ts`, `src/data/db.test.ts`

**Interfaces:**
- Produces จาก `types.ts`: ช่องใหม่ `MenuItem.mayContain`, `MenuItem.confirmedSafe`, `Exclusion.onMayContain`, `Candidate.warnings` และชนิด `MayContainPolicy`, `Hazard`, `Warning` ตาม Step 1 ส่วน `ExclusionResult` เป็น `{ status: "ok"; candidate } | { status: "cut"; hazards: Hazard[] }`
- Produces จาก `pick.ts`: `CutMenu = { menu: MenuItem; hazards: Hazard[] }`, `Pool.cut: CutMenu[]` แทน `unverifiedCut` และ `PickResult.warnings: Warning[]`
- Produces จาก `testFixtures.ts`: `allergy(ingredient, overrides?: Partial<Exclusion>)` และ `dislike(ingredient)`

- [x] **Step 1: แก้ชนิดข้อมูลและตัวช่วยเทสต์**

```diff
// src/domain/types.ts
@@ -18,4 +18,6 @@ export type MenuItem = {
   addOns: { name: string; contains: Ingredient[] }[]; // เช่น ไข่ดาว มี egg
-  contains: Ingredient[]; // ส่วนผสมประจำเมนู ไม่รวมเนื้อที่เลือกได้
+  contains: Ingredient[]; // มีแน่และเอาออกไม่ได้ ไม่รวมเนื้อที่เลือกได้
+  mayContain: Ingredient[]; // บางร้านใส่ หรือขอไม่ใส่ได้
   customContains: string[]; // id ของ CustomIngredient ที่ผู้ใช้ติดแท็กเอง
+  confirmedSafe: Hazard[]; // สิ่งที่ผู้ใช้ยืนยันว่ากินได้ในเมนูนี้
   ingredientsKnown: boolean; // false = ผู้ใช้ยังไม่ยืนยันว่าระบุส่วนผสมครบ
@@ -43,2 +45,3 @@ export type Exclusion = {
   allowedSeasonings: Seasoning[]; // เครื่องปรุงที่ผู้ใช้ยืนยันว่ากินได้ ใช้เฉพาะ allergy
+  onMayContain: MayContainPolicy; // ใช้เฉพาะ allergy ส่วน dislike เป็น ask เสมอ
 };
@@ -63,2 +66,11 @@ export type AddOn = MenuItem["addOns"][number];
 export type Rng = () => number;
+export type MayContainPolicy = "cut" | "ask";
+
+// เหตุผลที่เมนูถูกตัด แยกชนิดไว้เพื่อให้การยืนยันมีผลเฉพาะเรื่องที่ผู้ใช้เห็นตอนกด
+export type Hazard =
+  | Ingredient
+  | `custom:${string}`
+  | `protein:${Protein}` // เนื้อทุกตัวเลือกของเมนูเป็นสิ่งที่ไม่กิน
+  | `unverified:${string}`; // ยังไม่ระบุส่วนผสม และผู้ใช้แพ้สิ่งนี้
+export type Warning = { kind: "ask" | "confirmed"; hazard: Hazard };
 
@@ -70,7 +82,6 @@ export type Candidate = {
   addOns: AddOn[];
+  warnings: Warning[];
 };
-// unverified = ผ่านทุกข้อ แต่ยังไม่ระบุส่วนผสมและมีรายการระดับแพ้
 export type ExclusionResult =
   | { status: "ok"; candidate: Candidate }
-  | { status: "blocked" }
-  | { status: "unverified" };
+  | { status: "cut"; hazards: Hazard[] };
```

```diff
// src/domain/testFixtures.ts
@@ -1,3 +1,3 @@
 import { NO_FILTERS, type PickInput } from "./pick";
-import type { MenuItem, Rng } from "./types";
+import type { Exclusion, Ingredient, MenuItem, Rng } from "./types";
 
@@ -12,3 +12,5 @@ export function makeMenu(overrides: Partial<MenuItem> = {}): MenuItem {
     contains: [],
+    mayContain: [],
     customContains: [],
+    confirmedSafe: [],
     ingredientsKnown: true,
@@ -24,2 +26,10 @@ export function makeMenu(overrides: Partial<MenuItem> = {}): MenuItem {
 
+export function allergy(ingredient: Ingredient, overrides: Partial<Exclusion> = {}): Exclusion {
+  return { target: { kind: "builtin", ingredient }, level: "allergy", allowedSeasonings: [], onMayContain: "cut", ...overrides };
+}
+
+export function dislike(ingredient: Ingredient): Exclusion {
+  return allergy(ingredient, { level: "dislike" });
+}
+
 // mulberry32
```

- [x] **Step 2: แทนที่ `exclusions.test.ts` ทั้งไฟล์**

```ts
// src/domain/exclusions.test.ts
import { describe, expect, test } from "vitest";
import { applyExclusions } from "./exclusions";
import { allergy, dislike, makeMenu } from "./testFixtures";
import type { Exclusion, Hazard, MenuItem } from "./types";

const check = (menu: Partial<MenuItem>, exclusions: Exclusion[]) => applyExclusions(makeMenu(menu), exclusions);
const hazards = (menu: Partial<MenuItem>, exclusions: Exclusion[]): Hazard[] => {
  const result = check(menu, exclusions);
  return result.status === "cut" ? result.hazards : [];
};
const candidate = (menu: Partial<MenuItem>, exclusions: Exclusion[]) => {
  const result = check(menu, exclusions);
  if (result.status === "cut") throw new Error(`cut: ${result.hazards.join()}`);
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
    const confirmed: Partial<MenuItem> = { ...menu, confirmedSafe: ["unverified:shrimp"] };
    expect(hazards(confirmed, [allergy("shrimp")])).toEqual([]);
    expect(hazards(confirmed, [allergy("shrimp"), allergy("peanut")])).toEqual(["unverified:peanut"]);
  });
});

describe("ยืนยันว่ากินได้", () => {
  test("กลับมาเฉพาะเหตุผลที่ยืนยัน เหตุผลใหม่ยังตัด", () => {
    const menu: Partial<MenuItem> = { contains: ["fish_sauce"], mayContain: ["peanut"], confirmedSafe: ["peanut"] };
    expect(hazards(menu, [allergy("peanut")])).toEqual([]);
    expect(hazards(menu, [allergy("peanut"), allergy("fish")])).toEqual(["fish_sauce"]);
  });
  test("ผลลัพธ์ยังเตือน: มีแน่บอกว่ายืนยันแล้ว ไม่แน่ยังให้ถามร้าน", () => {
    const menu: Partial<MenuItem> = {
      contains: ["fish_sauce"], mayContain: ["peanut"], confirmedSafe: ["peanut", "fish_sauce"],
    };
    expect(candidate(menu, [allergy("peanut"), allergy("fish")]).warnings).toEqual([
      { kind: "ask", hazard: "peanut" }, { kind: "confirmed", hazard: "fish_sauce" },
    ]);
  });
  test("ยืนยันกุ้งที่ผสมในเมนู ไม่ได้แปลว่ากินกุ้งเป็นเนื้อหลักหรือของเพิ่มได้", () => {
    const menu: Partial<MenuItem> = {
      proteinOptions: ["shrimp", "chicken"], addOns: [{ name: "กุ้ง", contains: ["shrimp"] }],
      contains: ["shrimp"], confirmedSafe: ["shrimp"],
    };
    expect(candidate(menu, [allergy("shrimp")])).toMatchObject({ proteins: ["chicken"], addOns: [] });
    expect(hazards(menu, [allergy("shrimp"), dislike("chicken")])).toEqual(["protein:shrimp", "protein:chicken"]);
  });
  test("ยืนยันทุกเหตุผลที่แสดง แล้วเมนูต้องกลับมา", () => {
    const menu: Partial<MenuItem> = {
      proteinOptions: ["fish", "shrimp"], contains: ["fish_sauce", "peanut"], mayContain: ["shrimp_paste", "egg"],
      customContains: ["c1"], ingredientsKnown: false,
    };
    const exclusions = [allergy("fish"), allergy("shrimp"), allergy("egg"), dislike("peanut"), custom("allergy")];
    const confirmedSafe = hazards(menu, exclusions);
    expect(confirmedSafe).toHaveLength(11);
    expect(candidate({ ...menu, confirmedSafe }, exclusions).proteins).toEqual(["fish", "shrimp"]);
  });
});
```

- [x] **Step 3: ปรับเทสต์อื่น** ใน `label.test.ts` ทำเฉพาะเพิ่ม `warnings: []` ในตัวช่วย `result` ส่วนที่เหลือเป็นของ Task 2

```diff
// src/domain/ingredients.test.ts
@@ -2,3 +2,3 @@ import { expect, test } from "vitest";
 import { applyExclusions } from "./exclusions";
-import { makeMenu } from "./testFixtures";
+import { dislike, makeMenu } from "./testFixtures";
 import type { Ingredient, Protein } from "./types";
@@ -10,5 +10,3 @@ test.each<[Protein, Ingredient]>([
   const menu = makeMenu({ proteinOptions: [protein, "none"] });
-  const result = applyExclusions(menu, [
-    { target: { kind: "builtin", ingredient }, level: "dislike", allowedSeasonings: [] },
-  ]);
+  const result = applyExclusions(menu, [dislike(ingredient)]);
   expect(result).toMatchObject({ status: "ok", candidate: { proteins: ["none"] } });
```

```diff
// src/domain/pool.test.ts
@@ -3,4 +3,4 @@ import { describe, expect, test } from "vitest";
 import { buildPool, NO_FILTERS, type Filters, type PickInput } from "./pick";
-import { makeInput, makeMenu } from "./testFixtures";
-import type { Candidate, Exclusion } from "./types";
+import { allergy, dislike, makeInput, makeMenu } from "./testFixtures";
+import type { Candidate } from "./types";
 
@@ -10,5 +10,3 @@ const pool = (overrides: Partial<PickInput>) => buildPool(makeInput(overrides),
 const only = (filters: Partial<Filters>): Filters => ({ ...NO_FILTERS, ...filters });
-const noPork: Exclusion = {
-  target: { kind: "builtin", ingredient: "pork" }, level: "dislike", allowedSeasonings: [],
-};
+const noPork = dislike("pork");
 const [a, b, c] = ["a", "b", "c"].map((id) => makeMenu({ id })) as [
@@ -68,6 +66,13 @@ describe("จำนวนและสาเหตุที่หมด", () => {
   });
-  test("นับเมนูที่ถูกตัดเพราะยังไม่ระบุส่วนผสม", () => {
-    const menus = [a, makeMenu({ id: "u", ingredientsKnown: false })];
-    const exclusions: Exclusion[] = [{ ...noPork, level: "allergy" }];
-    expect(pool({ menus, exclusions })).toMatchObject({ unverifiedCut: 1, emptyReason: null });
+  test("บอกเมนูที่ถูกตัดพร้อมเหตุผล เฉพาะในขอบเขตและไม่ขึ้นกับตัวกรอง", () => {
+    const unknown = makeMenu({ id: "unknown", ingredientsKnown: false });
+    const broth = makeMenu({ id: "broth", mayContain: ["pork"] });
+    const outside = makeMenu({ id: "outside", contains: ["pork"] });
+    const result = pool({
+      menus: [a, unknown, broth, outside], scope: { kind: "ids", menuIds: ["a", "unknown", "broth"] },
+      exclusions: [allergy("pork")], filters: only({ prices: [3] }),
+    });
+    expect(result.cut).toEqual([
+      { menu: unknown, hazards: ["unverified:pork"] }, { menu: broth, hazards: ["pork"] },
+    ]);
   });
```

```diff
// src/domain/pick.test.ts
@@ -3,4 +3,4 @@ import { describe, expect, test } from "vitest";
 import { NO_FILTERS, pick, type PickInput, type PickResult } from "./pick";
-import { makeInput, makeMenu, seededRng } from "./testFixtures";
-import type { Exclusion, MenuItem } from "./types";
+import { allergy, dislike, makeInput, makeMenu, seededRng } from "./testFixtures";
+import type { MenuItem } from "./types";
 
@@ -30,6 +30,4 @@ describe("ไม่กินหมู 10,000 ครั้ง", () => {
   ];
-  test.each(["allergy", "dislike"] as const)("ระดับ %s", (level) => {
-    const exclusions: Exclusion[] = [
-      { target: { kind: "builtin", ingredient: "pork" }, level, allowedSeasonings: [] },
-    ];
+  test.each([["แพ้", allergy("pork")], ["ไม่ชอบ", dislike("pork")]])("ระดับ %s", (_level, exclusion) => {
+    const exclusions = [exclusion];
     const results = sample({ menus, exclusions });
@@ -78,5 +76,3 @@ describe("น้ำหนักและตัวเลือก", () => {
     const addOns = [{ name: "กากหมู", contains: ["pork" as const] }, { name: "ไข่ดาว", contains: ["egg" as const] }];
-    const exclusions: Exclusion[] = [
-      { target: { kind: "builtin", ingredient: "pork" }, level: "allergy", allowedSeasonings: [] },
-    ];
+    const exclusions = [allergy("pork")];
     const results = sample({ menus: [makeMenu({ addOns })], exclusions }, 200);
@@ -84,5 +80,10 @@ describe("น้ำหนักและตัวเลือก", () => {
   });
+  test("ผลลัพธ์มีคำเตือนของเมนูที่สุ่มได้", () => {
+    const menus = [makeMenu({ mayContain: ["peanut"] })];
+    const exclusions = [allergy("peanut", { onMayContain: "ask" })];
+    expect(sample({ menus, exclusions }, 1)[0]?.warnings).toEqual([{ kind: "ask", hazard: "peanut" }]);
+  });
   test("ช่องที่ยังไม่ระบุได้ null", () => {
     const menus = [makeMenu({ proteinOptions: [], spiceOptions: [] })];
-    expect(sample({ menus }, 1)).toEqual([{ menuId: "menu", protein: null, spice: null, addOn: null }]);
+    expect(sample({ menus }, 1)).toEqual([{ menuId: "menu", protein: null, spice: null, addOn: null, warnings: [] }]);
   });
@@ -133,5 +134,3 @@ describe("เมื่อไม่มีเมนูเหลือ", () => {
   test("ไม่ผ่อนรายการไม่กิน แม้เมนูอื่นพักหมด", () => {
-    const exclusions: Exclusion[] = [
-      { target: { kind: "builtin", ingredient: "peanut" }, level: "dislike", allowedSeasonings: [] },
-    ];
+    const exclusions = [dislike("peanut")];
     const withPeanut = [...menus, makeMenu({ id: "peanut", contains: ["peanut"] })];
```

```diff
// src/data/seed.test.ts
@@ -3,2 +3,3 @@ import { describe, expect, test } from "vitest";
 import { makeMenu } from "../domain/testFixtures";
+import type { MenuItem } from "../domain/types";
 import { menuItemSchema, seedMenuSchema } from "./schemas";
@@ -8,3 +9,3 @@ const seed: SeedMenu = {
   id: "seed-test", name: "ชื่อใหม่", category: "curry", proteinOptions: ["chicken"], spiceOptions: [1, 2],
-  addOns: [], contains: ["shrimp_paste"], price: 2, sources: ["cook"],
+  addOns: [], contains: ["shrimp_paste"], mayContain: ["peanut"], price: 2, sources: ["cook"],
 };
@@ -14,3 +15,3 @@ describe("mergeSeed", () => {
     expect(mergeSeed(undefined, seed)).toEqual({
-      ...seed, customContains: [], ingredientsKnown: true, origin: "seed", editedFields: [], favorite: false, hidden: false,
+      ...seed, customContains: [], confirmedSafe: [], ingredientsKnown: true, origin: "seed", editedFields: [], favorite: false, hidden: false,
     });
@@ -20,3 +21,3 @@ describe("mergeSeed", () => {
     expect(mergeSeed(existing, seed)).toMatchObject({
-      name: "ชื่อของฉัน", price: 1, contains: ["shrimp_paste"], proteinOptions: ["chicken"], editedFields: ["name", "price"],
+      name: "ชื่อของฉัน", price: 1, contains: ["shrimp_paste"], mayContain: ["peanut"], proteinOptions: ["chicken"], editedFields: ["name", "price"],
     });
@@ -24,5 +25,11 @@ describe("mergeSeed", () => {
   test("ไม่แตะเมนูโปรด การซ่อน และแท็กที่ผู้ใช้เพิ่มเอง", () => {
-    const own = { favorite: true, hidden: true, customContains: ["c1"] };
+    const own = { favorite: true, hidden: true, customContains: ["c1"], confirmedSafe: ["peanut" as const] };
     expect(mergeSeed(makeMenu({ id: "seed-test", ...own }), seed)).toMatchObject(own);
   });
+  test("ข้อมูลที่บันทึกก่อนมีช่องใหม่ ได้ค่าเริ่มต้นครบ", () => {
+    const old: Partial<MenuItem> = makeMenu({ id: "seed-test", favorite: true });
+    delete old.mayContain;
+    delete old.confirmedSafe;
+    expect(mergeSeed(old as MenuItem, seed)).toMatchObject({ mayContain: ["peanut"], confirmedSafe: [], favorite: true });
+  });
 });
@@ -41,3 +48,3 @@ describe("schemas", () => {
     { name: "" }, { name: " เว้นวรรค" }, { category: "dessert" }, { proteinOptions: ["pork", "pork"] },
-    { spiceOptions: [4] }, { contains: ["shellfish"] }, { price: 0 }, { extra: true },
+    { spiceOptions: [4] }, { contains: ["shellfish"] }, { mayContain: ["shellfish"] }, { price: 0 }, { extra: true },
     { addOns: [{ name: "ไข่ดาว", contains: ["eggs"] }] },
@@ -47,2 +54,8 @@ describe("schemas", () => {
   });
+  test("เหตุผลที่ยืนยันต้องเป็นรูปแบบที่รู้จัก", () => {
+    expect(valid({ confirmedSafe: ["peanut", "custom:c1", "protein:fish", "unverified:custom:c1"] })).toBe(true);
+    for (const hazard of ["shellfish", "protein:crab", "custom:", "unverified:"]) {
+      expect(valid({ confirmedSafe: [hazard] })).toBe(false);
+    }
+  });
   test("id ของเมนูตั้งต้นต้องขึ้นต้นด้วย seed-", () => {
```

```diff
// src/data/seedMenus.test.ts
@@ -4,2 +4,3 @@ import { describe, expect, test } from "vitest";
 import { applyExclusions } from "../domain/exclusions";
+import { dislike } from "../domain/testFixtures";
 import type { Ingredient } from "../domain/types";
@@ -11,6 +12,5 @@ import { renderTagDocument } from "./tagDocument";
 const always = (ingredient: Ingredient) =>
-  SEED_MENUS.filter((seed) => {
-    const exclusion = { target: { kind: "builtin" as const, ingredient }, level: "dislike" as const, allowedSeasonings: [] };
-    return applyExclusions(mergeSeed(undefined, seed), [exclusion]).status === "blocked";
-  }).map((menu) => menu.name);
+  SEED_MENUS.filter((seed) => applyExclusions(mergeSeed(undefined, seed), [dislike(ingredient)]).status === "cut").map(
+    (menu) => menu.name,
+  );
 
@@ -33,2 +33,5 @@ describe("เมนูตั้งต้น", () => {
   });
+  test("ส่วนผสมเดียวกันไม่อยู่ทั้งกลุ่มมีแน่และกลุ่มถามร้าน", () => {
+    expect(SEED_MENUS.filter((menu) => menu.mayContain.some((item) => menu.contains.includes(item)))).toEqual([]);
+  });
   test("ตรงกับตารางแท็กที่เจ้าของตรวจ", () => {
```

```diff
// src/data/db.test.ts
@@ -13,3 +13,3 @@ afterEach(() => db.delete());
 const seed = (id: string, overrides: Partial<SeedMenu> = {}): SeedMenu => ({
-  id, name: id, category: "rice", proteinOptions: ["none"], spiceOptions: [0], addOns: [], contains: [], price: 1,
+  id, name: id, category: "rice", proteinOptions: ["none"], spiceOptions: [0], addOns: [], contains: [], mayContain: [], price: 1,
   sources: ["buy"], ...overrides,
```

- [x] **Step 4: รันให้เห็นว่าไม่ผ่าน** `npx vitest run` ต้อง FAIL ใน `exclusions`, `pool`, `pick`, `seed` และ `seedMenus`

- [x] **Step 5: เขียน `applyExclusions` ใหม่** ตามกฎนี้
  - รวมทุกรายการเป็น map จากส่วนผสมไปยังนโยบาย `cut` หรือ `ask` โดย `cut` ชนะเสมอ ระดับไม่ชอบเป็น `ask` เสมอ เครื่องปรุงได้นโยบายเดียวกับสิ่งที่แพ้
  - เหตุผลที่มีแน่ เรียงตามนี้: ส่วนผสมใน `contains`, `custom:<id>`, `protein:<เนื้อ>` ทุกตัวเมื่อไม่เหลือเนื้อที่กินได้, `unverified:<สิ่งที่แพ้>` ต่อรายการแพ้เมื่อ `ingredientsKnown` เป็น false (สิ่งที่พิมพ์เองใช้ `unverified:custom:<id>`)
  - เหตุผลที่ต้องถามคือส่วนผสมใน `mayContain` ที่อยู่ใน map จะตัดเมื่อเป็น `cut`
  - คืน `cut` พร้อมเหตุผลที่ยังไม่อยู่ใน `confirmedSafe` ถ้าไม่เหลือเหตุผลจึงผ่าน
  - เมนูที่ผ่าน: `warnings` มี `ask` ของทุกสิ่งที่ต้องถามแม้ยืนยันแล้ว ตามด้วย `confirmed` ของสิ่งที่มีแน่
  - เนื้อที่ใช้สุ่มคือตัวที่กินได้ ใช้ตัวที่ยืนยันเฉพาะเมื่อไม่มีตัวที่กินได้เหลือ ของเพิ่มที่ไม่กินตัดเสมอ

- [x] **Step 6: แก้ `pick.ts`** เก็บเมนูที่ถูกตัดลง `Pool.cut` ตามลำดับเมนู และส่ง `warnings` ของเมนูที่สุ่มได้ไปกับ `PickResult`

- [x] **Step 7: แก้ `seed.ts` และ `schemas.ts`** เพิ่ม `mayContain` ใน `SEED_FIELDS`, ให้ `mergeSeed` เริ่มจากค่าเริ่มต้นของเมนูใหม่ก่อนทับด้วยข้อมูลเดิม เพื่อให้ข้อมูลเก่าได้ช่องที่ขาด และให้ schema ของ `confirmedSafe` รับเฉพาะรูปแบบใน `Hazard` ด้วย `z.templateLiteral`

- [x] **Step 8: แก้ `tagDocument.ts` ตามนี้ทุกบรรทัด** แล้วแทนที่ `docs/seed-menu-tags.md` ด้วย `docs/seed-menu-tags-next.md` โดยไม่เหลือไฟล์ `-next`

```diff
// src/data/tagDocument.ts
@@ -3,3 +3,3 @@ import { PROTEIN_INGREDIENTS, SEASONING_SOURCES } from "../domain/ingredients";
 import { CATEGORY_LABELS, INGREDIENT_LABELS, PRICE_LABELS, PROTEIN_LABELS, SOURCE_LABELS, SPICE_LABELS } from "../domain/label";
-import { MAIN_INGREDIENTS, SEASONINGS, type Category, type Exclusion, type Ingredient, type MenuItem } from "../domain/types";
+import { MAIN_INGREDIENTS, SEASONINGS, type Category, type Exclusion, type Ingredient, type MayContainPolicy, type MenuItem } from "../domain/types";
 import { mergeSeed, type SeedMenu } from "./seed";
@@ -12,6 +12,7 @@ const INTRO = `# แท็กเมนูตั้งต้น
 
-- น้ำซุปก๋วยเตี๋ยว สุกี้น้ำ และโจ๊ก ถือว่าต้มจากกระดูกหมู จึงมีหมูเสมอแม้เลือกเนื้ออื่น
-- พริกแกงถือว่ามีกะปิ และน้ำพริกเผาถือว่ามีกุ้งแห้งกับกะปิ
+- **มีแน่** คือส่วนที่ร้านส่วนใหญ่ใส่และเอาออกไม่ได้ เช่น กะปิในพริกแกง
+- **ถามร้านก่อน** คือบางร้านใส่ หรือโรยแยกจนขอไม่ใส่ได้ เช่น ถั่วลิสงในผัดไทย ถ้าไม่แน่ใจว่ามีไหมให้ใส่ไว้กลุ่มนี้
+- น้ำซุปก๋วยเตี๋ยว สุกี้น้ำ โจ๊ก และข้าวต้ม อาจต้มจากกระดูกหมู จึงต้องถามร้านแม้เลือกเนื้ออื่น
+- น้ำพริกเผาถือว่ามีกุ้งแห้งกับกะปิ
 - เต้าเจี้ยวนับเป็นซีอิ๊ว ส่วนไตปลาและน้ำบูดูนับเป็นปลาร้า
-- เมนูที่บางร้านใส่บางร้านไม่ใส่ ให้ถือว่าใส่
 - งบต่อจาน: ถูกไม่เกินราว 60 บาท กลางราว 60–120 บาท แพงเกิน 120 บาท
@@ -27,2 +28,3 @@ function row(menu: SeedMenu): string {
     ingredients(menu.contains),
+    ingredients(menu.mayContain),
     menu.addOns.map((addOn) => `${addOn.name} (${ingredients(addOn.contains)})`).join("; ") || "-",
@@ -40,4 +42,4 @@ function categorySection(category: Category, menus: SeedMenu[]): string {
     "",
-    "| เมนู | เนื้อที่เลือกได้ | ส่วนผสมประจำ | ของเพิ่ม | ความเผ็ด | งบ | ที่มา | id |",
-    "| --- | --- | --- | --- | --- | --- | --- | --- |",
+    "| เมนู | เนื้อที่เลือกได้ | มีแน่ | ถามร้านก่อน | ของเพิ่ม | ความเผ็ด | งบ | ที่มา | id |",
+    "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
     ...menus.filter((menu) => menu.category === category).map(row),
@@ -47,9 +49,13 @@ function categorySection(category: Category, menus: SeedMenu[]): string {
 function ingredientSection(ingredient: Ingredient, menus: MenuItem[]): string {
-  const check = (menu: MenuItem, level: Exclusion["level"]) =>
-    applyExclusions(menu, [{ target: { kind: "builtin", ingredient }, level, allowedSeasonings: [] }]).status;
-  const cut = (level: Exclusion["level"]) => menus.filter((menu) => check(menu, level) === "blocked");
-  const always = cut("dislike");
+  const exclusion = { target: { kind: "builtin" as const, ingredient }, allowedSeasonings: [] };
+  const cutBy = (level: Exclusion["level"], onMayContain: MayContainPolicy) =>
+    menus.filter((menu) => applyExclusions(menu, [{ ...exclusion, level, onMayContain }]).status === "cut");
+  const left = (cut: MenuItem[]) => menus.length - cut.length;
+
+  const certain = cutBy("dislike", "ask");
+  const possible = menus.filter((menu) => !certain.includes(menu) && menu.mayContain.includes(ingredient));
   const optional = menus.filter(
     (menu) =>
-      !always.includes(menu) &&
+      !certain.includes(menu) &&
+      !possible.includes(menu) &&
       (menu.proteinOptions.some((protein) => PROTEIN_INGREDIENTS[protein].includes(ingredient)) ||
@@ -58,2 +64,3 @@ function ingredientSection(ingredient: Ingredient, menus: MenuItem[]): string {
   const seasonings = SEASONINGS.filter((seasoning) => SEASONING_SOURCES[seasoning].some((source) => source === ingredient));
+  const group = (title: string, found: MenuItem[]) => `- ${title} (${found.length}): ${list(found.map((menu) => menu.name))}`;
   const lines = [
@@ -61,7 +68,10 @@ function ingredientSection(ingredient: Ingredient, menus: MenuItem[]): string {
     "",
-    `- มีเสมอ (${always.length}): ${list(always.map((menu) => menu.name))}`,
-    `- มีเฉพาะบางตัวเลือก (${optional.length}): ${list(optional.map((menu) => menu.name))}`,
+    group("มีแน่", certain),
+    group("ถามร้านก่อน", possible),
+    group("มีเฉพาะบางตัวเลือก", optional),
   ];
-  if (seasonings.length > 0) lines.push(`- ถ้าตั้งเป็นแพ้ จะตัดเมนูที่มี ${ingredients(seasonings)} ด้วย`);
-  lines.push(`- เหลือสุ่มได้จาก ${menus.length}: ไม่ชอบ ${menus.length - always.length}, แพ้ ${menus.length - cut("allergy").length}`);
+  if (seasonings.length > 0) lines.push(`- ถ้าตั้งเป็นแพ้ จะนับ ${ingredients(seasonings)} ด้วย`);
+  lines.push(
+    `- เหลือสุ่มได้จาก ${menus.length}: ไม่ชอบ ${left(certain)}, แพ้แบบตัดออกก่อน ${left(cutBy("allergy", "cut"))}, แพ้แบบถามร้าน ${left(cutBy("allergy", "ask"))}`,
+  );
   return lines.join("\n");
```

- [x] **Step 9: แก้ `seedMenus.ts`** ให้ `contains` และ `mayContain` ตรงกับคอลัมน์ "มีแน่" และ "ถามร้านก่อน" ช่องอื่นไม่เปลี่ยน และเพิ่ม `SEED_VERSION` เป็น 2

- [x] **Step 10: รันให้ผ่าน** `npm test`, `npm run typecheck` และ `npm run lint` ต้องผ่าน

- [x] **Step 11: Commit** `feat: separate certain and ask-the-shop ingredients`

---

### Task 2: คำอธิบายภาษาไทย

**Files:**
- Modify: `src/domain/label.ts`
- Test: `src/domain/label.test.ts`

**Interfaces:**
- Consumes: `Hazard`, `Warning`
- Produces: `CustomNames = Record<string, string>` (id เป็นชื่อ), `hazardLabel(hazard: Hazard, customNames?: CustomNames): string`, `warningTexts(warnings: Warning[], customNames?: CustomNames): string[]`

- [x] **Step 1: เขียนเทสต์ที่ยังไม่ผ่าน**

```diff
// src/domain/label.test.ts
@@ -3,3 +3,4 @@ import { expect, test } from "vitest";
 import {
-  buildLabel, CATEGORY_LABELS, INGREDIENT_LABELS, PRICE_LABELS, PROTEIN_LABELS, SOURCE_LABELS, SPICE_LABELS,
+  buildLabel, CATEGORY_LABELS, hazardLabel, INGREDIENT_LABELS, PRICE_LABELS, PROTEIN_LABELS, SOURCE_LABELS, SPICE_LABELS,
+  warningTexts,
 } from "./label";
@@ -9,3 +10,3 @@ import { makeMenu } from "./testFixtures";
 const result = (overrides: Partial<PickResult>): PickResult => ({
-  menuId: "menu", protein: null, spice: null, addOn: null, ...overrides,
+  menuId: "menu", protein: null, spice: null, addOn: null, warnings: [], ...overrides,
 });
@@ -52 +53,20 @@ test("สุ่มได้ none จากหลายตัวเลือก",
 });
+
+test("เหตุผลที่ตัดเป็นภาษาไทย", () => {
+  const names = { c1: "ผักชี" };
+  expect(hazardLabel("shrimp_paste")).toBe("กะปิ");
+  expect(hazardLabel("protein:crispy_pork")).toBe("หมูกรอบ");
+  expect(hazardLabel("custom:c1", names)).toBe("ผักชี");
+  expect(hazardLabel("custom:deleted", names)).toBe("สิ่งที่คุณเพิ่มเอง");
+  expect(hazardLabel("unverified:peanut")).toBe("อาจมีถั่วลิสง (ยังไม่ระบุส่วนผสม)");
+  expect(hazardLabel("unverified:custom:c1", names)).toBe("อาจมีผักชี (ยังไม่ระบุส่วนผสม)");
+});
+test("คำเตือนในผลลัพธ์ รวมคำที่ซ้ำ", () => {
+  expect(warningTexts([])).toEqual([]);
+  expect(
+    warningTexts([
+      { kind: "ask", hazard: "peanut" }, { kind: "ask", hazard: "shrimp" },
+      { kind: "confirmed", hazard: "fish" }, { kind: "confirmed", hazard: "protein:fish" }, { kind: "confirmed", hazard: "custom:c1" },
+    ], { c1: "ผักชี" }),
+  ).toEqual(["ถามร้านก่อนสั่ง: มีถั่วลิสงหรือกุ้งไหม ขอไม่ใส่ได้หรือเปล่า", "คุณยืนยันว่ากินได้: ปลา, ผักชี"]);
+});
```

- [x] **Step 2: รันให้เห็นว่าไม่ผ่าน** `npx vitest run src/domain/label.test.ts` ต้อง FAIL เพราะไม่มี `hazardLabel`

- [x] **Step 3: เขียนสองฟังก์ชัน** ใช้ `INGREDIENT_LABELS` และ `PROTEIN_LABELS` ที่มีอยู่ ข้อความที่ซ้ำแสดงครั้งเดียว

- [x] **Step 4: รันให้ผ่าน** คำสั่งเดิมต้อง PASS

- [x] **Step 5: Commit** `feat: explain cut menus and warnings in Thai`

---

### Task 3: บันทึกการยืนยัน

**Files:**
- Modify: `src/data/menus.ts`
- Test: `src/data/menus.test.ts`

**Interfaces:**
- Produces: `confirmSafe(db: AppDatabase, id: string, hazards: Hazard[]): Promise<void>` และ `MenuEdits` รับ `confirmedSafe` ยกเลิกการยืนยันด้วย `saveMenuEdits(db, id, { confirmedSafe: [] })`

- [x] **Step 1: เขียนเทสต์ที่ยังไม่ผ่าน**

```diff
// src/data/menus.test.ts
@@ -5,3 +5,3 @@ import { makeMenu } from "../domain/testFixtures";
 import { AppDatabase } from "./db";
-import { saveMenuEdits } from "./menus";
+import { confirmSafe, saveMenuEdits } from "./menus";
 
@@ -55 +55,10 @@ test("ไม่พบเมนู แจ้ง error และไม่สร้
 });
+
+test("ยืนยันว่ากินได้ สะสมไม่ซ้ำ ไม่นับว่าแก้ และยกเลิกได้", async () => {
+  await confirmSafe(db, "seed-a", ["peanut", "egg"]);
+  await confirmSafe(db, "seed-a", ["peanut", "protein:pork"]);
+  expect(await db.menus.get("seed-a")).toEqual({ ...menu, confirmedSafe: ["peanut", "egg", "protein:pork"] });
+  await saveMenuEdits(db, "seed-a", { confirmedSafe: [] });
+  expect(await db.menus.get("seed-a")).toEqual(menu);
+  await expect(confirmSafe(db, "missing", ["peanut"])).rejects.toThrow("missing");
+});
```

- [x] **Step 2: รันให้เห็นว่าไม่ผ่าน** `npx vitest run src/data/menus.test.ts` ต้อง FAIL เพราะไม่มี `confirmSafe`

- [x] **Step 3: เขียน `confirmSafe`** อ่านและเขียนใน transaction เดียว รวมกับที่ยืนยันไว้เดิมโดยไม่ซ้ำ

- [x] **Step 4: รันให้ผ่าน** คำสั่งเดิมต้อง PASS

- [x] **Step 5: Commit** `feat: remember menus the user confirmed safe`

---

### Task 4: ตรวจทั้งเฟส

- [x] **Step 1: ตรวจฐานข้อมูลเดิมในเบราว์เซอร์จริง** ใช้โปรไฟล์เดียวกันตลอด: เปิดแอปจาก commit ก่อนเริ่มเฟสนี้ให้สร้างฐานข้อมูล ตั้ง `favorite` ของ `seed-pad-thai` เป็น true ใน IndexedDB แล้วเปิดแอปรุ่นใหม่ที่ origin เดิม ต้องเห็น 82 เมนู, `seed-pad-thai` ยังเป็นโปรดและมี `peanut` ใน `mayContain`, `confirmedSafe` เป็น array ว่าง และ `seedVersion` เป็น 2 รายงานตรง ๆ ว่าตรวจด้วยวิธีไหน

- [x] **Step 2: ตรวจทั้งเฟส** `npm run lint`, `npm test` และ `npm run build` ต้องจบด้วย exit 0 และ `grep -rnE "unverifiedCut|\"blocked\"" src` ต้องไม่พบ

- [x] **Step 3: Commit** ติ๊กเกณฑ์เฟส 2.5 ที่ตรวจแล้วในแผนหลัก ยกเว้นข้อที่เจ้าของต้องตรวจตาราง ข้อความ `docs: mark phase 2.5 complete` แล้วรายงานผลและหยุดรอก่อนเริ่มเฟส 3
