# เฟส 1: โครงโปรเจกต์และกติกาการสุ่ม Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**สถานะ:** เสร็จแล้ว ตอนตรวจงานพบว่าเทสต์ในแผนนี้ยังไม่ครอบคลุมบางกฎ จึงเพิ่มเทสต์ในโค้ด ให้ยึดไฟล์เทสต์ใน `src/domain/` เป็นหลัก

**Goal:** ได้โปรเจกต์ที่รัน ทดสอบ และ build ได้ พร้อมกติกาการสุ่มทั้งหมดเป็นฟังก์ชันล้วนที่มีเทสต์ครบ โดยยังไม่มีหน้าจอใช้งานจริง

**Architecture:** กติกาอยู่ใน `src/domain/` ไม่แตะ UI, ฐานข้อมูล, `Math.random` หรือ `Date.now` ข้อมูลไหลทางเดียว: `applyExclusions` ตัดสิ่งที่ไม่กินรายเมนู → `buildPool` คัดเมนูตามขั้น → `pick` สุ่ม → `spin` คุมจำนวนครั้งในรอบ → `buildLabel` ทำชื่อผลลัพธ์

**Tech Stack:** React 19, TypeScript 6.0, Vite 8, Vitest 5, ESLint 10

**Spec:** [docs/thai-menu-randomizer-plan.md](../../thai-menu-randomizer-plan.md) หัวข้อ "โครงสร้างข้อมูลและเมนูตั้งต้น", "กติกาการสุ่ม" และ "เฟส 1"

## Global Constraints

- ข้อความบนหน้าจอเป็นภาษาไทย ชื่อตัวแปรและไฟล์เป็นภาษาอังกฤษ
- ห้ามเพิ่มฟีเจอร์นอกรายการ ถ้าเห็นว่าจำเป็นให้ถามเจ้าของก่อน
- ห้ามเขียนว่าเจ้าของแพ้หรือไม่กินอะไรลงในโค้ด เทสต์ เอกสาร หรือข้อความ commit (หมูและกุ้งในเทสต์มาจากเกณฑ์ตรวจรับ ไม่ใช่ข้อมูลเจ้าของ)
- commit บน `main` และ push ขึ้น `origin` ได้หลังจบแต่ละ Task เมื่อเทสต์ผ่าน ห้ามใส่ `Co-Authored-By`
- ห้ามนำแอปขึ้น GitHub Pages ในเฟสนี้
- ห้ามผ่อนรายการ "ไม่กินสิ่งนี้" ไม่ว่ากรณีใด
- ฟังก์ชันใน `src/domain/` รับ `rng: () => number` (ค่า 0 ถึงน้อยกว่า 1) และ `now: number` (มิลลิวินาที) เป็นพารามิเตอร์
- TypeScript ต้องเป็น `~6.0` เพราะ `typescript-eslint` 8.77 รองรับแค่ก่อน 6.1 (ตัวล่าสุดคือ 7.1.2)
- เทสต์ห้ามพึ่งลำดับการเรียก `rng` ภายในฟังก์ชัน

## Review Focus

แผนหลักไม่ได้พูดถึงกรณีเหล่านี้ แต่มีโอกาสเจอจริง แต่ละข้อมีเทสต์ใน Task ที่ระบุ

1. ตัดหมูแล้วกรอง "หมูหรือไก่": กะเพราต้องออกแค่ไก่ (Task 4)
2. ชุดเมนูอ้างถึงเมนูที่ลบแล้วหรือมี id ซ้ำ: ข้าม id ที่หาไม่เจอ และเมนูซ้ำต้องไม่มีโอกาสออกเพิ่ม (Task 4)
3. ตั้งสิ่งเดียวกันทั้ง "แพ้" และ "ไม่ชอบ": ใช้กฎที่เข้มกว่า (Task 2)
4. ประวัติมีวันที่ในอนาคตเพราะนาฬิกาเครื่องเคยผิด: ต้องไม่ทำให้เมนูถูกพักค้าง (Task 3)
5. ขอใหม่แล้วไม่มีเมนูอื่น: ต้องไม่เสียสิทธิ์ขอใหม่ (Task 7)

## โครงไฟล์

| ไฟล์ | หน้าที่ |
| --- | --- |
| `src/domain/types.ts` | ชนิดข้อมูลทั้งหมดของกติกา |
| `src/domain/ingredients.ts` | ตารางแปลงเนื้อสัตว์และเครื่องปรุง |
| `src/domain/exclusions.ts` | ตัดสิ่งที่ไม่กินออกจากเมนูหนึ่งรายการ |
| `src/domain/rest.ts` | คำนวณช่วงพักตามวันปฏิทิน |
| `src/domain/pick.ts` | คัดเมนูตามขั้นและสุ่ม |
| `src/domain/label.ts` | ชื่อผลลัพธ์ภาษาไทย |
| `src/domain/round.ts` | รอบและจำนวนครั้งที่ขอใหม่ได้ |
| `src/domain/testFixtures.ts` | ตัวช่วยสำหรับเทสต์เท่านั้น |

`exclusions.ts`, `rest.ts` และ `round.ts` เพิ่มจากโครงในแผนหลัก เพื่อไม่ให้ `pick.ts` ทำหลายหน้าที่

---

### Task 1: ตั้งโปรเจกต์

**Files:**
- Create: `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `index.html`, `src/main.tsx`, `src/App.tsx`

**Interfaces:**
- Produces: คำสั่ง `npm run dev`, `build`, `test`, `lint`, `typecheck`

- [x] **Step 1: เริ่ม git** ตั้ง `main`, `origin` และอีเมล noreply เฉพาะ repo นี้แล้ว

- [x] **Step 2: สร้าง `.gitignore`** มี `node_modules`, `dist`, `coverage`, `playwright-report`, `test-results`, `.env*`, `*.local`, `.claude/settings.local.json`

- [x] **Step 3: สร้าง `package.json` และติดตั้งแพ็กเกจ**

```json
{
  "name": "thai-menu-randomizer",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "npm run typecheck && vite build",
    "test": "vitest run",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit"
  }
}
```

```bash
npm i react@^19.3.1 react-dom@^19.3.1
npm i -D vite@^8.4.6 @vitejs/plugin-react@^6.4.0 vitest@^5.1.2 "typescript@~6.0.3" eslint@^10.17.0 @eslint/js@^10.0.1 typescript-eslint@^8.77.0 eslint-plugin-react-hooks@^7.1.1 globals@^17.15.1 @types/react@^19.3.4 @types/react-dom@^19.3.0 @types/node@^24.19.5
```

- [x] **Step 4: สร้างไฟล์ตั้งค่า** ชุดนี้ทดลองรันครบทุกคำสั่งแล้วบน Node 24.13

`tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["vite/client", "node"]
  },
  "include": ["src", "vite.config.ts"]
}
```

`vite.config.ts`

```ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: { environment: "node", include: ["src/**/*.test.ts"], passWithNoTests: true },
});
```

`eslint.config.js`

```js
import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [js.configs.recommended, tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
  },
]);
```

- [x] **Step 5: สร้างหน้าเปล่า** `index.html` ใช้ `lang="th"`, viewport `width=device-width, initial-scale=1` และ title "สุ่มเมนูอาหารไทย" ส่วน `src/App.tsx` export `App()` ที่แสดง `<h1>สุ่มเมนูอาหารไทย</h1>` และ `src/main.tsx` render ลง `#root` ใน `StrictMode`

- [x] **Step 6: ตรวจ** รัน `npm run lint`, `npm test`, `npm run build` ต้องจบด้วย exit 0 ทุกคำสั่ง แล้วรัน `npm run dev` เปิดหน้าเว็บต้องเห็น "สุ่มเมนูอาหารไทย"

- [x] **Step 7: Commit** ไฟล์ข้างต้นด้วยข้อความ `chore: scaffold project`

---

### Task 2: ชนิดข้อมูลและการตัดสิ่งที่ไม่กิน

**Files:**
- Create: `src/domain/types.ts`, `src/domain/ingredients.ts`, `src/domain/exclusions.ts`, `src/domain/testFixtures.ts`
- Test: `src/domain/exclusions.test.ts`

**Interfaces:**
- Produces จาก `types.ts`: `MenuItem`, `Collection`, `HistoryEntry`, `CustomIngredient`, `Exclusion`, `Settings` ตรงตามแผนหลักทุกช่อง และชนิดด้านล่าง
- Produces จาก `ingredients.ts`: `PROTEIN_INGREDIENTS: Record<Protein, Ingredient[]>`, `SEASONING_SOURCES: Record<Seasoning, MainIngredient[]>`
- Produces จาก `exclusions.ts`: `applyExclusions(menu: MenuItem, exclusions: Exclusion[]): ExclusionResult`
- Produces จาก `testFixtures.ts`: `makeMenu(overrides?: Partial<MenuItem>): MenuItem`, `seededRng(seed: number): Rng`

- [x] **Step 1: เขียน `types.ts`** ใส่ชนิดจากแผนหลัก และเพิ่มส่วนนี้ ค่าใน `PROTEINS`, `MAIN_INGREDIENTS` และ `SEASONINGS` คัดจากแผนหลักตามลำดับ เป็น `as const` เพื่อให้ Zod ใช้ต่อในเฟส 2

```ts
export type Protein = (typeof PROTEINS)[number];
export type MainIngredient = (typeof MAIN_INGREDIENTS)[number];
export type Seasoning = (typeof SEASONINGS)[number];
export type Ingredient = MainIngredient | Seasoning;
export type Category = MenuItem["category"];
export type SpiceLevel = 0 | 1 | 2 | 3;
export type Price = 1 | 2 | 3;
export type Source = "cook" | "buy";
export type AddOn = MenuItem["addOns"][number];
export type Rng = () => number;

// เมนูพร้อมตัวเลือกที่เหลือหลังตัด ส่วน menu เก็บข้อมูลเดิมไว้ครบ
export type Candidate = {
  menu: MenuItem;
  proteins: Protein[];
  spices: SpiceLevel[];
  addOns: AddOn[];
};
// unverified = ผ่านทุกข้อ แต่ยังไม่ระบุส่วนผสมและมีรายการระดับแพ้
export type ExclusionResult =
  | { status: "ok"; candidate: Candidate }
  | { status: "blocked" }
  | { status: "unverified" };
```

- [x] **Step 2: เขียน `ingredients.ts`**

`PROTEIN_INGREDIENTS`: `crispy_pork` → `["pork"]`, `tofu` → `["soy"]`, `none` → `[]` ที่เหลือแปลงเป็นชื่อเดียวกัน

`SEASONING_SOURCES`: `shrimp_paste` → `["shrimp"]`, `fish_sauce` และ `fermented_fish` → `["fish"]`, `oyster_sauce` → `["mollusc"]`, `soy_sauce` → `["soy", "wheat"]`

- [x] **Step 3: เขียน `testFixtures.ts`** `seededRng` ใช้ mulberry32 ส่วนค่าเริ่มต้นของ `makeMenu` คือ:

```ts
{
  id: "menu", name: "เมนูทดสอบ", category: "rice",
  proteinOptions: ["none"], spiceOptions: [0], addOns: [], contains: [], customContains: [],
  ingredientsKnown: true, price: 1, sources: ["cook", "buy"], origin: "seed",
  editedFields: [], favorite: false, hidden: false,
}
```

- [x] **Step 4: เขียนเทสต์ที่ยังไม่ผ่าน**

```ts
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
```

- [x] **Step 5: รันให้เห็นว่าไม่ผ่าน** `npx vitest run src/domain/exclusions.test.ts` ต้อง FAIL เพราะไม่พบ `./exclusions`

- [x] **Step 6: เขียน `applyExclusions`** รวมส่วนผสมต้องห้ามจากทุกรายการเป็น set เดียวก่อน แล้วค่อยเทียบกับเมนู รายการแพ้เพิ่มเครื่องปรุงจาก `SEASONING_SOURCES` ที่ไม่อยู่ใน `allowedSeasonings` ของรายการนั้น

- [x] **Step 7: รันให้ผ่าน** คำสั่งเดิมต้อง PASS และ `npm run typecheck` ต้องผ่าน

- [x] **Step 8: Commit** `feat: add domain types and exclusion rules`

---

### Task 3: ช่วงพักเมนู

**Files:**
- Create: `src/domain/rest.ts`
- Test: `src/domain/rest.test.ts`

**Interfaces:**
- Consumes: `HistoryEntry`
- Produces: `MealRecord = Pick<HistoryEntry, "menuId" | "eatenAt">`, `lastEatenAt(menuId: string, history: MealRecord[], now: number): number | null`, `isResting(menuId: string, history: MealRecord[], restDays: number, now: number): boolean`

- [x] **Step 1: เขียนเทสต์ที่ยังไม่ผ่าน** (21 ธันวาคม 2026 เป็นวันจันทร์)

```ts
// src/domain/rest.test.ts
import { expect, test } from "vitest";
import { isResting, lastEatenAt } from "./rest";

const at = (day: number, hour = 12, minute = 0) => new Date(2026, 11, day, hour, minute).getTime();
const eaten = (...times: number[]) => times.map((eatenAt) => ({ menuId: "a", eatenAt }));

test("กินวันจันทร์ พัก 3 วัน กลับมาวันศุกร์ นับตามวันปฏิทิน", () => {
  const history = eaten(at(21, 23, 50));
  expect(isResting("a", history, 3, at(21, 23, 55))).toBe(true);
  expect(isResting("a", history, 3, at(24, 23, 59))).toBe(true);
  expect(isResting("a", history, 3, at(25, 0, 1))).toBe(false);
});

test("restDays เป็น 0 คือปิด แม้เพิ่งกินวันนี้", () => {
  expect(isResting("a", eaten(at(21)), 0, at(21, 13))).toBe(false);
});

test("ใช้ครั้งล่าสุดของเมนูนั้น ไม่ขึ้นกับลำดับประวัติ", () => {
  const history = [...eaten(at(20), at(10)), { menuId: "b", eatenAt: at(22) }];
  expect(lastEatenAt("a", history, at(22))).toBe(at(20));
  expect(lastEatenAt("c", history, at(22))).toBeNull();
  expect(isResting("c", history, 3, at(22))).toBe(false);
});

test("ข้ามประวัติที่เป็นวันในอนาคต", () => {
  const history = eaten(at(10), new Date(2030, 0, 1).getTime());
  expect(lastEatenAt("a", history, at(24))).toBe(at(10));
  expect(isResting("a", history, 3, at(24))).toBe(false);
});
```

- [x] **Step 2: รันให้เห็นว่าไม่ผ่าน** `npx vitest run src/domain/rest.test.ts` ต้อง FAIL เพราะไม่พบ `./rest`

- [x] **Step 3: เขียน `rest.ts`** หาจำนวนวันด้วยการแปลงปี เดือน วันตามเวลาเครื่องเป็น `Date.UTC` แล้วลบกัน ห้ามหารเวลาจริงด้วย 24 ชั่วโมง เมนูพักอยู่เมื่อ `restDays > 0` และผลต่างไม่เกิน `restDays`

- [x] **Step 4: รันให้ผ่าน** คำสั่งเดิมต้อง PASS

- [x] **Step 5: Commit** `feat: add calendar-day rest rule`

---

### Task 4: คัดเมนูตามขั้น

**Files:**
- Create: `src/domain/pick.ts`
- Test: `src/domain/pool.test.ts`

**Interfaces:**
- Consumes: `applyExclusions`, `isResting`, `MealRecord`, `Candidate`
- Produces จาก `pick.ts`:

```ts
export type Scope = { kind: "all" } | { kind: "ids"; menuIds: string[] };
export type Filters = {
  categories: Category[]; proteins: Protein[]; spices: SpiceLevel[]; prices: Price[]; sources: Source[];
};
export const NO_FILTERS: Filters;
export type PickInput = {
  menus: MenuItem[]; scope: Scope; exclusions: Exclusion[]; filters: Filters;
  history: MealRecord[]; restDays: number; shownMenuIds: string[];
};
export type EmptyReason = "scope" | "exclusions" | "filters" | "shown";
export type Pool = {
  matched: Candidate[];     // หลังข้อ 3 ใช้แสดงจำนวนเมนูที่เข้าเงื่อนไข
  fresh: Candidate[];       // หลังข้อ 4
  available: Candidate[];   // หลังข้อ 5
  restingCount: number;     // จำนวนใน matched ที่พักอยู่
  unverifiedCut: number;    // จำนวนที่ได้สถานะ unverified
  emptyReason: EmptyReason | null; // ขั้นแรกที่หมด, null รวมกรณีหมดเพราะช่วงพัก
};
export function buildPool(input: PickInput, now: number): Pool;
```

- [x] **Step 1: เพิ่มตัวช่วยใน `testFixtures.ts`** `makeInput(overrides?: Partial<PickInput>): PickInput` ค่าเริ่มต้นคือ `menus: []`, `scope: { kind: "all" }`, `filters: NO_FILTERS`, `restDays: 3` และ array ว่างในช่องที่เหลือ

- [x] **Step 2: เขียนเทสต์ที่ยังไม่ผ่าน**

```ts
// src/domain/pool.test.ts
import { describe, expect, test } from "vitest";
import { buildPool, NO_FILTERS, type Filters, type PickInput } from "./pick";
import { makeInput, makeMenu } from "./testFixtures";
import type { Candidate, Exclusion } from "./types";

const NOW = new Date(2026, 11, 24, 12).getTime();
const ids = (list: Candidate[]) => list.map((c) => c.menu.id);
const pool = (overrides: Partial<PickInput>) => buildPool(makeInput(overrides), NOW);
const only = (filters: Partial<Filters>): Filters => ({ ...NO_FILTERS, ...filters });
const noPork: Exclusion = {
  target: { kind: "builtin", ingredient: "pork" }, level: "dislike", allowedSeasonings: [],
};
const [a, b, c] = ["a", "b", "c"].map((id) => makeMenu({ id })) as [
  ReturnType<typeof makeMenu>, ReturnType<typeof makeMenu>, ReturnType<typeof makeMenu>,
];

describe("ขอบเขต", () => {
  test("ทั้งหมด ตัดเมนูที่ซ่อน", () => {
    expect(ids(pool({ menus: [a, makeMenu({ id: "h", hidden: true })] }).available)).toEqual(["a"]);
  });
  test("ตาม id ข้าม id ที่ลบแล้ว และไม่นับซ้ำ", () => {
    const scope = { kind: "ids" as const, menuIds: ["b", "deleted", "b"] };
    expect(ids(pool({ menus: [a, b, c], scope }).available)).toEqual(["b"]);
  });
});

describe("ตัวกรอง", () => {
  const menus = [
    makeMenu({ id: "rice", category: "rice", proteinOptions: ["pork", "chicken"], spiceOptions: [0, 2], price: 1, sources: ["buy"] }),
    makeMenu({ id: "curry", category: "curry", proteinOptions: ["beef"], spiceOptions: [3], price: 3, sources: ["cook"] }),
    makeMenu({ id: "blank", category: "rice", proteinOptions: [], spiceOptions: [], price: null, sources: [] }),
  ];
  test.each<[string, Partial<Filters>, string[]]>([
    ["ไม่เลือกเลย", {}, ["rice", "curry", "blank"]],
    ["ประเภท", { categories: ["rice"] }, ["rice", "blank"]],
    ["ในกลุ่มเดียวกันเป็นหรือ", { proteins: ["chicken", "beef"] }, ["rice", "curry"]],
    ["ข้ามกลุ่มเป็นและ", { proteins: ["chicken", "beef"], prices: [3] }, ["curry"]],
    ["ความเผ็ด", { spices: [2] }, ["rice"]],
    ["แหล่งที่มา", { sources: ["cook"] }, ["curry"]],
  ])("%s", (_name, filters, expected) => {
    expect(ids(pool({ menus, filters: only(filters) }).matched)).toEqual(expected);
  });
  test("เหลือเฉพาะตัวเลือกที่ตรงตัวกรอง", () => {
    const [first] = pool({ menus, filters: only({ proteins: ["chicken"], spices: [2] }) }).matched;
    expect(first).toMatchObject({ proteins: ["chicken"], spices: [2] });
  });
  test("ตัดหมูแล้วกรองหมูหรือไก่ เหลือแค่ไก่", () => {
    const [first] = pool({ menus, exclusions: [noPork], filters: only({ proteins: ["pork", "chicken"] }) }).matched;
    expect(first?.proteins).toEqual(["chicken"]);
  });
  test("ตัวกรองเนื้อไม่ดู contains", () => {
    const menu = makeMenu({ proteinOptions: ["shrimp"], contains: ["pork"] });
    expect(pool({ menus: [menu], filters: only({ proteins: ["pork"] }) }).matched).toEqual([]);
  });
});

describe("จำนวนและสาเหตุที่หมด", () => {
  const restB = [{ menuId: "b", eatenAt: NOW }];
  test("แยกเมนูที่ออกแล้วกับเมนูที่พัก", () => {
    const result = pool({ menus: [a, b, c], shownMenuIds: ["a"], history: restB });
    expect([ids(result.matched), ids(result.fresh), ids(result.available)]).toEqual([["a", "b", "c"], ["b", "c"], ["c"]]);
    expect(result).toMatchObject({ restingCount: 1, emptyReason: null });
  });
  test("นับเมนูที่ถูกตัดเพราะยังไม่ระบุส่วนผสม", () => {
    const menus = [a, makeMenu({ id: "u", ingredientsKnown: false })];
    const exclusions: Exclusion[] = [{ ...noPork, level: "allergy" }];
    expect(pool({ menus, exclusions })).toMatchObject({ unverifiedCut: 1, emptyReason: null });
  });
  test.each<[string, Partial<PickInput>]>([
    ["scope", { menus: [] }],
    ["exclusions", { menus: [makeMenu({ contains: ["pork"] })], exclusions: [noPork], filters: only({ prices: [3] }) }],
    ["filters", { menus: [a], filters: only({ prices: [3] }) }],
    ["shown", { menus: [a], shownMenuIds: ["a"], history: [{ menuId: "a", eatenAt: NOW }] }],
  ])("หมดที่ขั้น %s", (reason, overrides) => {
    expect(pool(overrides).emptyReason).toBe(reason);
  });
  test("หมดเพราะช่วงพัก ไม่นับเป็น emptyReason", () => {
    const result = pool({ menus: [a, b], shownMenuIds: ["a"], history: restB });
    expect(result.available).toEqual([]);
    expect(result).toMatchObject({ emptyReason: null });
  });
});
```

- [x] **Step 3: รันให้เห็นว่าไม่ผ่าน** `npx vitest run src/domain/pool.test.ts` ต้อง FAIL เพราะไม่พบ `./pick`

- [x] **Step 4: เขียน `buildPool`** ตามลำดับข้อ 1–5 ในกติกาการสุ่ม คงลำดับเมนูตาม `menus`

- [x] **Step 5: รันให้ผ่าน** คำสั่งเดิมต้อง PASS

- [x] **Step 6: Commit** `feat: add staged menu pool`

---

### Task 5: สุ่มเมนูและตัวเลือก

**Files:**
- Modify: `src/domain/pick.ts`
- Test: `src/domain/pick.test.ts`

**Interfaces:**
- Consumes: `buildPool`, `lastEatenAt`
- Produces:

```ts
export type PickResult = {
  menuId: string; protein: Protein | null; spice: SpiceLevel | null; addOn: AddOn | null;
};
export type PickOutcome =
  | { kind: "picked"; result: PickResult; restRelaxed: boolean }
  | { kind: "empty"; reason: EmptyReason };
export function pick(input: PickInput, rng: Rng, now: number): PickOutcome;
```

- [x] **Step 1: เขียนเทสต์ที่ยังไม่ผ่าน**

```ts
// src/domain/pick.test.ts
import { describe, expect, test } from "vitest";
import { pick, type PickInput, type PickResult } from "./pick";
import { makeInput, makeMenu, seededRng } from "./testFixtures";
import type { Exclusion, MenuItem } from "./types";

const NOW = new Date(2026, 11, 24, 12).getTime();
const DAY = 86_400_000;
const RUNS = 10_000;

function sample(overrides: Partial<PickInput>, runs = RUNS): PickResult[] {
  const rng = seededRng(20261224);
  const input = makeInput(overrides);
  return Array.from({ length: runs }, () => {
    const outcome = pick(input, rng, NOW);
    if (outcome.kind !== "picked") throw new Error(`empty: ${outcome.reason}`);
    return outcome.result;
  });
}
const share = (results: PickResult[], test: (r: PickResult) => boolean) =>
  results.filter(test).length / results.length;

describe("ไม่กินหมู 10,000 ครั้ง", () => {
  const menus: MenuItem[] = [
    makeMenu({ id: "kaprao", proteinOptions: ["pork", "crispy_pork", "chicken"], addOns: [{ name: "กากหมู", contains: ["pork"] }] }),
    makeMenu({ id: "pork-only", proteinOptions: ["pork"] }),
    makeMenu({ id: "crispy-only", proteinOptions: ["crispy_pork"] }),
    makeMenu({ id: "hidden-pork", proteinOptions: ["shrimp"], contains: ["pork"] }),
    makeMenu({ id: "fish", proteinOptions: ["fish"] }),
  ];
  test.each(["allergy", "dislike"] as const)("ระดับ %s", (level) => {
    const exclusions: Exclusion[] = [
      { target: { kind: "builtin", ingredient: "pork" }, level, allowedSeasonings: [] },
    ];
    const results = sample({ menus, exclusions });
    expect(new Set(results.map((r) => r.menuId))).toEqual(new Set(["kaprao", "fish"]));
    expect(new Set(results.map((r) => r.protein))).toEqual(new Set(["chicken", "fish"]));
    expect(results.every((r) => r.addOn === null)).toBe(true);
  });
});

describe("น้ำหนักและตัวเลือก", () => {
  test("เมนูโปรดออกประมาณ 2 เท่าของเมนูอื่นแต่ละเมนู", () => {
    const menus = [makeMenu({ id: "fav", favorite: true }), makeMenu({ id: "x" }), makeMenu({ id: "y" })];
    const results = sample({ menus });
    const count = (id: string) => results.filter((r) => r.menuId === id).length;
    for (const other of ["x", "y"]) {
      const ratio = count("fav") / count(other);
      expect(ratio).toBeGreaterThan(1.8);
      expect(ratio).toBeLessThan(2.2);
    }
  });
  test("เมนูที่มีเนื้อหลายแบบไม่ออกบ่อยกว่า", () => {
    const menus = [
      makeMenu({ id: "one", proteinOptions: ["duck"] }),
      makeMenu({ id: "many", proteinOptions: ["pork", "chicken", "beef", "fish", "shrimp", "squid"] }),
    ];
    const many = share(sample({ menus }), (r) => r.menuId === "many");
    expect(many).toBeGreaterThan(0.47);
    expect(many).toBeLessThan(0.53);
  });
  test("ของเพิ่มออก 50% และออกได้ทุกอย่าง", () => {
    const addOns = [{ name: "ไข่ดาว", contains: ["egg" as const] }, { name: "ไข่เจียว", contains: ["egg" as const] }];
    const results = sample({ menus: [makeMenu({ addOns })] });
    const withAddOn = share(results, (r) => r.addOn !== null);
    expect(withAddOn).toBeGreaterThan(0.47);
    expect(withAddOn).toBeLessThan(0.53);
    expect(new Set(results.map((r) => r.addOn?.name))).toEqual(new Set([undefined, "ไข่ดาว", "ไข่เจียว"]));
  });
  test("ช่องที่ยังไม่ระบุได้ null", () => {
    const menus = [makeMenu({ proteinOptions: [], spiceOptions: [] })];
    expect(sample({ menus }, 1)).toEqual([{ menuId: "menu", protein: null, spice: null, addOn: null }]);
  });
  test.each([0, 1 - Number.EPSILON])("rng คืน %s ยังได้ผลที่ถูกต้อง", (value) => {
    const menus = [makeMenu({ id: "a", proteinOptions: ["pork", "chicken"] }), makeMenu({ id: "b", proteinOptions: ["pork", "chicken"] })];
    const outcome = pick(makeInput({ menus }), () => value, NOW);
    if (outcome.kind !== "picked") throw new Error("ต้องสุ่มได้");
    expect(["a", "b"]).toContain(outcome.result.menuId);
    expect(["pork", "chicken"]).toContain(outcome.result.protein);
  });
  test("seed เดิมได้ผลเดิม", () => {
    const menus = ["a", "b", "c"].map((id) => makeMenu({ id, proteinOptions: ["pork", "chicken"] }));
    expect(sample({ menus }, 50)).toEqual(sample({ menus }, 50));
  });
});

describe("เมื่อไม่มีเมนูเหลือ", () => {
  const menus = ["a", "b", "c"].map((id) => makeMenu({ id }));
  const history = [
    { menuId: "a", eatenAt: NOW - 3 * DAY },
    { menuId: "b", eatenAt: NOW - 2 * DAY },
    { menuId: "c", eatenAt: NOW - DAY },
  ];
  test("พักหมด เลือกเมนูที่ไม่ได้กินนานที่สุด", () => {
    expect(pick(makeInput({ menus, history }), seededRng(1), NOW)).toMatchObject({
      kind: "picked", result: { menuId: "a" }, restRelaxed: true,
    });
  });
  test("พักหมดและบางเมนูออกแล้ว เลือกจากที่ยังไม่ออก", () => {
    expect(pick(makeInput({ menus, history, shownMenuIds: ["a"] }), seededRng(1), NOW)).toMatchObject({
      kind: "picked", result: { menuId: "b" }, restRelaxed: true,
    });
  });
  test("ไม่ได้กินนานเท่ากัน ให้สุ่ม", () => {
    const tied = menus.map((m) => ({ menuId: m.id, eatenAt: NOW - DAY }));
    expect(new Set(sample({ menus, history: tied }, 200).map((r) => r.menuId))).toEqual(new Set(["a", "b", "c"]));
  });
  test("ยังมีเมนูที่ไม่พัก ไม่ผ่อนช่วงพัก", () => {
    expect(pick(makeInput({ menus, history: history.slice(0, 2) }), seededRng(1), NOW)).toMatchObject({
      result: { menuId: "c" }, restRelaxed: false,
    });
  });
  test("ออกครบแล้ว คืนสาเหตุแทนการผ่อนช่วงพัก", () => {
    expect(pick(makeInput({ menus, history, shownMenuIds: ["a", "b", "c"] }), seededRng(1), NOW)).toEqual({
      kind: "empty", reason: "shown",
    });
  });
  test("ไม่ผ่อนรายการไม่กิน แม้เมนูอื่นพักหมด", () => {
    const exclusions: Exclusion[] = [
      { target: { kind: "builtin", ingredient: "peanut" }, level: "dislike", allowedSeasonings: [] },
    ];
    const withPeanut = [...menus, makeMenu({ id: "peanut", contains: ["peanut"] })];
    expect(pick(makeInput({ menus: withPeanut, history, exclusions }), seededRng(1), NOW)).toMatchObject({
      result: { menuId: "a" }, restRelaxed: true,
    });
  });
});
```

- [x] **Step 2: รันให้เห็นว่าไม่ผ่าน** `npx vitest run src/domain/pick.test.ts` ต้อง FAIL เพราะไม่มี `pick`

- [x] **Step 3: เขียน `pick`** ถ้า `emptyReason` ไม่เป็น null คืน `empty` ถ้า `available` ว่าง ให้สุ่มเท่า ๆ กันจากเมนูใน `fresh` ที่ `lastEatenAt` เก่าที่สุด นอกนั้นสุ่มตามน้ำหนักจาก `available` (โปรด 2, อื่น 1) แล้วสุ่มตัวเลือกจาก `Candidate` ไม่ใช่จาก `menu`

- [x] **Step 4: รันให้ผ่าน** คำสั่งเดิมต้อง PASS

- [x] **Step 5: Commit** `feat: add weighted menu pick`

---

### Task 6: ชื่อผลลัพธ์

**Files:**
- Create: `src/domain/label.ts`
- Test: `src/domain/label.test.ts`

**Interfaces:**
- Consumes: `PickResult`, `MenuItem`
- Produces: `buildLabel(menu: MenuItem, result: PickResult): string`, `PROTEIN_LABELS: Record<Protein, string>`, `SPICE_LABELS: Record<SpiceLevel, string>`

ข้อความที่ใช้:
- เนื้อ: `pork` หมู, `crispy_pork` หมูกรอบ, `chicken` ไก่, `beef` เนื้อ, `duck` เป็ด, `fish` ปลา, `shrimp` กุ้ง, `squid` ปลาหมึก, `tofu` เต้าหู้, `egg` ไข่, `none` ไม่ใส่เนื้อ
- ความเผ็ด 0–3: ไม่เผ็ด, เผ็ดน้อย, เผ็ดกลาง, เผ็ดมาก

- [x] **Step 1: เขียนเทสต์ที่ยังไม่ผ่าน**

```ts
// src/domain/label.test.ts
import { expect, test } from "vitest";
import { buildLabel } from "./label";
import type { PickResult } from "./pick";
import { makeMenu } from "./testFixtures";

const result = (overrides: Partial<PickResult>): PickResult => ({
  menuId: "menu", protein: null, spice: null, addOn: null, ...overrides,
});
const kaprao = makeMenu({
  name: "ข้าวผัดกะเพรา", proteinOptions: ["pork", "crispy_pork", "chicken", "none"], spiceOptions: [1, 2, 3],
});

test("แสดงครบทุกส่วนตามลำดับ", () => {
  const addOn = { name: "ไข่ดาว", contains: ["egg" as const] };
  expect(buildLabel(kaprao, result({ protein: "crispy_pork", spice: 2, addOn }))).toBe(
    "ข้าวผัดกะเพรา · หมูกรอบ · เผ็ดกลาง · ไข่ดาว",
  );
});
test("มีเนื้อและความเผ็ดแบบเดียว แสดงแค่ชื่อ", () => {
  const menu = makeMenu({ name: "ข้าวมันไก่", proteinOptions: ["chicken"], spiceOptions: [0] });
  expect(buildLabel(menu, result({ protein: "chicken", spice: 0 }))).toBe("ข้าวมันไก่");
});
test("ยังไม่ระบุ แสดงแค่ชื่อ", () => {
  const menu = makeMenu({ name: "เมนูของฉัน", proteinOptions: [], spiceOptions: [] });
  expect(buildLabel(menu, result({}))).toBe("เมนูของฉัน");
});
test("สุ่มได้ none จากหลายตัวเลือก", () => {
  expect(buildLabel(kaprao, result({ protein: "none", spice: 1 }))).toBe("ข้าวผัดกะเพรา · ไม่ใส่เนื้อ · เผ็ดน้อย");
});
```

- [x] **Step 2: รันให้เห็นว่าไม่ผ่าน** `npx vitest run src/domain/label.test.ts` ต้อง FAIL เพราะไม่พบ `./label`

- [x] **Step 3: เขียน `label.ts`** ตัดสินว่าจะแสดงเนื้อหรือความเผ็ดจากจำนวนตัวเลือกใน `menu` ไม่ใช่ตัวเลือกที่เหลือหลังตัด คั่นด้วย `" · "`

- [x] **Step 4: รันให้ผ่าน** คำสั่งเดิมต้อง PASS

- [x] **Step 5: Commit** `feat: add Thai result labels`

---

### Task 7: รอบการสุ่ม

**Files:**
- Create: `src/domain/round.ts`
- Test: `src/domain/round.test.ts`

**Interfaces:**
- Consumes: `pick`, `PickInput`, `PickOutcome`, `PickResult`
- Produces:

```ts
export const MAX_REROLLS = 3;
export type Round = { shownMenuIds: string[]; current: PickResult | null; rerollsLeft: number };
export function newRound(): Round;
export function canReroll(round: Round): boolean;
// outcome เป็น null เมื่อขอใหม่ครบแล้ว และ round ที่คืนต้องเป็นค่าเดิม
export function spin(
  round: Round, input: Omit<PickInput, "shownMenuIds">, rng: Rng, now: number,
): { round: Round; outcome: PickOutcome | null };
```

เฟส 3 เรียก `newRound()` เมื่อกด "เอาอันนี้", "เริ่มใหม่" หรือเปลี่ยนขอบเขต ตัวกรอง หรือรายการไม่กิน

- [x] **Step 1: เขียนเทสต์ที่ยังไม่ผ่าน**

```ts
// src/domain/round.test.ts
import { expect, test } from "vitest";
import { canReroll, newRound, spin } from "./round";
import { makeInput, makeMenu, seededRng } from "./testFixtures";

const NOW = new Date(2026, 11, 24, 12).getTime();
const input = (count: number) =>
  makeInput({ menus: Array.from({ length: count }, (_, i) => makeMenu({ id: `m${i}` })) });

test("สุ่มครั้งแรกบวกขอใหม่ 3 ครั้ง ไม่มีเมนูซ้ำ แล้วขอต่อไม่ได้", () => {
  const rng = seededRng(7);
  let round = newRound();
  expect(canReroll(round)).toBe(false);
  for (const left of [3, 2, 1, 0]) {
    round = spin(round, input(10), rng, NOW).round;
    expect(round.rerollsLeft).toBe(left);
  }
  expect(new Set(round.shownMenuIds).size).toBe(4);
  expect(canReroll(round)).toBe(false);
  expect(spin(round, input(10), rng, NOW)).toEqual({ round, outcome: null });
});

test("ไม่มีเมนูอื่นแล้ว คงผลเดิมและไม่เสียสิทธิ์ขอใหม่", () => {
  const rng = seededRng(7);
  const first = spin(newRound(), input(1), rng, NOW).round;
  const second = spin(first, input(1), rng, NOW);
  expect(second.outcome).toEqual({ kind: "empty", reason: "shown" });
  expect(second.round).toEqual(first);
  expect(first.current?.menuId).toBe("m0");
});

test("สุ่มครั้งแรกไม่ได้ผล ยังเป็นรอบว่าง", () => {
  expect(spin(newRound(), input(0), seededRng(7), NOW)).toEqual({
    round: newRound(), outcome: { kind: "empty", reason: "scope" },
  });
});
```

- [x] **Step 2: รันให้เห็นว่าไม่ผ่าน** `npx vitest run src/domain/round.test.ts` ต้อง FAIL เพราะไม่พบ `./round`

- [x] **Step 3: เขียน `round.ts`** ห้ามแก้ `round` ที่รับเข้ามา ให้คืน object ใหม่

- [x] **Step 4: รันให้ผ่าน** คำสั่งเดิมต้อง PASS

- [x] **Step 5: ตรวจทั้งเฟส** `npm run lint`, `npm test`, `npm run build` ต้องจบด้วย exit 0 และค้นหา `Math.random|Date.now` ใน `src/domain/` ต้องไม่พบ

- [x] **Step 6: Commit** `feat: add round and reroll limit` แล้วติ๊กเกณฑ์เฟส 1 ในแผนหลัก รายงานผลให้เจ้าของ และหยุดรอก่อนเริ่มเฟส 2

## เกณฑ์ตรวจรับเฟส 1 อยู่ที่ไหน

| เกณฑ์ในแผนหลัก | Task |
| --- | --- |
| git และคำสั่ง dev, build, test, lint, typecheck | 1 |
| เขียนเทสต์ก่อน `pick.ts` และ `label.ts` | 4, 5, 6 |
| ครบทุกข้อในกติกาและทุกแถวเมื่อไม่มีเมนูเหลือ | 2–7 |
| ไม่กินหมู 10,000 ครั้ง ทั้งสองระดับ | 5 |
| แพ้กุ้ง ปลดกะปิ และไม่ชอบกุ้ง | 2 |
| เมนูโปรดออกประมาณ 2 เท่า | 5 |

ปุ่มและข้อความเมื่อไม่มีเมนูเหลือเป็นงานหน้าจอของเฟส 3 เฟสนี้คืนแค่สาเหตุ
