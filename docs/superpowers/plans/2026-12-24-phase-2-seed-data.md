# เฟส 2: ฐานข้อมูลและเมนูตั้งต้น Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**สถานะ:** รอเจ้าของตรวจ ห้ามเริ่มจนกว่าจะอนุมัติทั้งแผนนี้และ [ตารางแท็ก](../../seed-menu-tags.md)

**Goal:** เปิดแอปแล้วมีเมนูตั้งต้น 82 เมนูอยู่ในเครื่อง และการอัปเดตชุดเมนูแก้แท็กที่ผิดได้โดยไม่ทับสิ่งที่ผู้ใช้แก้

**Architecture:** ตารางแท็กที่เจ้าของอนุมัติเป็นต้นฉบับ โค้ดใน `seedMenus.ts` ต้องสร้างตารางเดียวกันได้ทุกตัวอักษร ทุกครั้งที่เปิดแอป `prepareDatabase` รวมชุดตั้งต้นเข้ากับข้อมูลเดิมใน transaction เดียว โดย `mergeSeed` เป็นฟังก์ชันล้วนที่ตัดสินว่าช่องไหนใช้ค่าของใคร

**Tech Stack:** Dexie 4.4, Zod 4.6, fake-indexeddb 6.2 (เฉพาะเทสต์)

**Spec:** [docs/thai-menu-randomizer-plan.md](../../thai-menu-randomizer-plan.md) หัวข้อ "โครงสร้างข้อมูลและเมนูตั้งต้น" และ "เฟส 2"

## Global Constraints

- ข้อความบนหน้าจอเป็นภาษาไทย ชื่อตัวแปรและไฟล์เป็นภาษาอังกฤษ
- ห้ามเพิ่มฟีเจอร์นอกรายการ หน้าสุ่ม ประวัติ ชุดเมนู และสำรองข้อมูลอยู่ในเฟสหลัง
- ห้ามเขียนว่าเจ้าของแพ้หรือไม่กินอะไรลงในโค้ด เทสต์ เอกสาร หรือข้อความ commit
- ห้ามแก้ `docs/seed-menu-tags.md` ให้ตรงกับโค้ด ถ้าเทสต์ไม่ผ่านให้แก้โค้ด ถ้าคิดว่าแท็กผิดให้รายงานเจ้าของ
- ชื่อฐานข้อมูลคือ `thai-food-menu-randomizer`
- ไฟล์ใน `src/domain/` ห้าม import จาก `src/data/`
- เสร็จงานแล้ว commit ได้ ห้ามใส่ `Co-Authored-By` และห้ามนำแอปขึ้น GitHub Pages

## Review Focus

แผนหลักไม่ได้พูดถึงกรณีเหล่านี้ แต่มีโอกาสเจอจริง แต่ละข้อมีเทสต์ใน Task ที่ระบุ

1. กดบันทึกฟอร์มโดยไม่ได้แก้อะไร: ต้องไม่นับว่าแก้ ไม่เช่นนั้นเมนูนั้นจะไม่ได้รับแท็กที่แก้แล้วอีกเลย (Task 4)
2. แก้แท็กในโค้ดแต่ลืมเพิ่มเลข `SEED_VERSION`: ผู้ใช้ยังต้องได้แท็กใหม่ (Task 3)
3. เปิดแอปรุ่นเก่าที่ค้างในแคชหลังใช้รุ่นใหม่แล้ว: ต้องไม่ถอยแท็กกลับเป็นของเก่า (Task 3)
4. อัปเดตล้มกลางทาง: ข้อมูลเดิมต้องอยู่ครบ ไม่ค้างครึ่งเดียว (Task 3)
5. เปิดแอปสองแท็บพร้อมกันครั้งแรก: เมนูต้องไม่ซ้ำและไม่ error (Task 3)

## โครงไฟล์

| ไฟล์ | หน้าที่ |
| --- | --- |
| `docs/seed-menu-tags.md` | ตารางแท็กที่เจ้าของตรวจ มีอยู่แล้ว |
| `src/domain/label.ts` | เพิ่มคำไทยของส่วนผสม ประเภท งบ และที่มา |
| `src/data/schemas.ts` | Zod ของเมนูทั่วไปและเมนูตั้งต้น |
| `src/data/seed.ts` | ชนิด `SeedMenu` และกติการวมชุดตั้งต้น |
| `src/data/seedMenus.ts` | ข้อมูล 82 เมนู |
| `src/data/tagDocument.ts` | สร้างตารางแท็กจากข้อมูล ใช้ในเทสต์เท่านั้น |
| `src/data/db.ts` | ตาราง Dexie และการเตรียมข้อมูลตอนเปิดแอป |
| `src/data/menus.ts` | บันทึกการแก้เมนู |
| `src/App.tsx`, `src/main.tsx` | เตรียมข้อมูลแล้วบอกจำนวนเมนู |

---

### Task 1: รูปแบบข้อมูลและกติการวมชุดตั้งต้น

**Files:**
- Modify: `package.json`, `package-lock.json`
- Create: `src/data/seed.ts`, `src/data/schemas.ts`
- Test: `src/data/seed.test.ts`

**Interfaces:**
- Consumes: `MenuItem`, `Price`, `PROTEINS`, `MAIN_INGREDIENTS`, `SEASONINGS` จาก `src/domain/types.ts` และ `makeMenu` จาก `src/domain/testFixtures.ts`
- Produces จาก `seed.ts`:

```ts
export const SEED_FIELDS = [
  "name", "category", "proteinOptions", "spiceOptions", "addOns", "contains", "price", "sources",
] as const;
export type SeedField = (typeof SEED_FIELDS)[number];
export type SeedMenu = Pick<MenuItem, "id" | Exclude<SeedField, "price">> & { price: Price };
export function mergeSeed(existing: MenuItem | undefined, seed: SeedMenu): MenuItem;
```

- Produces จาก `schemas.ts`: `menuItemSchema: z.ZodType<MenuItem>`, `seedMenuSchema: z.ZodType<SeedMenu>`

- [ ] **Step 1: ติดตั้งแพ็กเกจ** `npm i dexie@^4.4.7 zod@^4.6.7` และ `npm i -D fake-indexeddb@^6.2.9`

- [ ] **Step 2: เขียนเทสต์ที่ยังไม่ผ่าน**

```ts
// src/data/seed.test.ts
import { describe, expect, test } from "vitest";
import { makeMenu } from "../domain/testFixtures";
import { menuItemSchema, seedMenuSchema } from "./schemas";
import { mergeSeed, type SeedMenu } from "./seed";

const seed: SeedMenu = {
  id: "seed-test", name: "ชื่อใหม่", category: "curry", proteinOptions: ["chicken"], spiceOptions: [1, 2],
  addOns: [], contains: ["shrimp_paste"], price: 2, sources: ["cook"],
};

describe("mergeSeed", () => {
  test("เมนูใหม่ได้ค่าเริ่มต้นครบ", () => {
    expect(mergeSeed(undefined, seed)).toEqual({
      ...seed, customContains: [], ingredientsKnown: true, origin: "seed", editedFields: [], favorite: false, hidden: false,
    });
  });
  test("อัปเดตเฉพาะช่องที่ผู้ใช้ไม่ได้แก้", () => {
    const existing = makeMenu({ id: "seed-test", name: "ชื่อของฉัน", price: 1, contains: [], editedFields: ["name", "price"] });
    expect(mergeSeed(existing, seed)).toMatchObject({
      name: "ชื่อของฉัน", price: 1, contains: ["shrimp_paste"], proteinOptions: ["chicken"], editedFields: ["name", "price"],
    });
  });
  test("ไม่แตะเมนูโปรด การซ่อน และแท็กที่ผู้ใช้เพิ่มเอง", () => {
    const own = { favorite: true, hidden: true, customContains: ["c1"] };
    expect(mergeSeed(makeMenu({ id: "seed-test", ...own }), seed)).toMatchObject(own);
  });
});

describe("schemas", () => {
  const valid = (overrides: object) => menuItemSchema.safeParse({ ...makeMenu(), ...overrides }).success;
  const validSeed = (overrides: object) => seedMenuSchema.safeParse({ ...seed, ...overrides }).success;

  test("เมนูผู้ใช้ปล่อยช่องที่ยังไม่ระบุได้ แต่เมนูตั้งต้นไม่ได้", () => {
    const blanks = [{ proteinOptions: [] }, { spiceOptions: [] }, { price: null }, { sources: [] }];
    expect(blanks.map(valid)).toEqual([true, true, true, true]);
    expect(blanks.map(validSeed)).toEqual([false, false, false, false]);
    expect(validSeed({})).toBe(true);
  });
  test.each([
    { name: "" }, { name: " เว้นวรรค" }, { category: "dessert" }, { proteinOptions: ["pork", "pork"] },
    { spiceOptions: [4] }, { contains: ["shellfish"] }, { price: 0 }, { extra: true },
    { addOns: [{ name: "ไข่ดาว", contains: ["eggs"] }] },
  ])("ไม่รับ %o", (overrides) => {
    expect(valid(overrides)).toBe(false);
    expect(validSeed(overrides)).toBe(false);
  });
  test("id ของเมนูตั้งต้นต้องขึ้นต้นด้วย seed-", () => {
    expect(validSeed({ id: "pad-thai" })).toBe(false);
  });
});
```

- [ ] **Step 3: รันให้เห็นว่าไม่ผ่าน** `npx vitest run src/data/seed.test.ts` ต้อง FAIL เพราะไม่พบ `./schemas`

- [ ] **Step 4: เขียน `seed.ts` และ `schemas.ts`** ใช้ `z.strictObject` ทั้งเมนูและของเพิ่ม array ของค่าห้ามซ้ำ ชื่อห้ามว่างหรือมีช่องว่างหัวท้าย และ id ของเมนูตั้งต้นตรงกับ `/^seed-[a-z]+(-[a-z]+)*$/`

- [ ] **Step 5: รันให้ผ่าน** คำสั่งเดิมต้อง PASS และ `npm run typecheck` ต้องผ่าน

- [ ] **Step 6: Commit** `feat: add menu schemas and seed merge rule`

---

### Task 2: เมนูตั้งต้น 82 เมนู

**Files:**
- Modify: `src/domain/label.ts`, `src/domain/label.test.ts`
- Create: `src/data/tagDocument.ts`, `src/data/seedMenus.ts`
- Test: `src/data/seedMenus.test.ts`

**Interfaces:**
- Consumes: `SeedMenu`, `mergeSeed`, `seedMenuSchema`, `applyExclusions`
- Produces: `SEED_VERSION = 1` และ `SEED_MENUS: SeedMenu[]` จาก `seedMenus.ts`, `renderTagDocument(seedMenus: SeedMenu[]): string` จาก `tagDocument.ts`

- [ ] **Step 1: เพิ่มคำไทยใน `label.ts`** พร้อมเทสต์ `toEqual` ใน `label.test.ts` แบบเดียวกับ `PROTEIN_LABELS`

```ts
export const INGREDIENT_LABELS: Record<Ingredient, string> = {
  pork: "หมู", chicken: "ไก่", beef: "เนื้อวัว", duck: "เป็ด", fish: "ปลา", shrimp: "กุ้ง", crab: "ปู", mollusc: "หอย",
  squid: "ปลาหมึก", egg: "ไข่", milk: "นม", peanut: "ถั่วลิสง", tree_nut: "ถั่วเปลือกแข็ง", soy: "ถั่วเหลือง",
  wheat: "แป้งสาลี", sesame: "งา", shrimp_paste: "กะปิ", fish_sauce: "น้ำปลา", fermented_fish: "ปลาร้า",
  oyster_sauce: "ซอสหอยนางรม", soy_sauce: "ซีอิ๊ว",
};
export const CATEGORY_LABELS: Record<Category, string> = {
  rice: "ข้าวจานเดียว", noodle: "เส้น", curry: "แกงและต้ม", stirfry: "ผัดและทอด", salad: "ยำและอีสาน", dip: "น้ำพริกและหลน",
};
export const PRICE_LABELS: Record<Price, string> = { 1: "ถูก", 2: "กลาง", 3: "แพง" };
export const SOURCE_LABELS: Record<Source, string> = { cook: "ทำเอง", buy: "ซื้อ" };
```

- [ ] **Step 2: เขียน `tagDocument.ts` ตามนี้ทุกบรรทัด** เพราะผลลัพธ์ต้องตรงกับไฟล์ที่เจ้าของตรวจ

```ts
import { applyExclusions } from "../domain/exclusions";
import { PROTEIN_INGREDIENTS, SEASONING_SOURCES } from "../domain/ingredients";
import { CATEGORY_LABELS, INGREDIENT_LABELS, PRICE_LABELS, PROTEIN_LABELS, SOURCE_LABELS, SPICE_LABELS } from "../domain/label";
import { MAIN_INGREDIENTS, SEASONINGS, type Category, type Exclusion, type Ingredient, type MenuItem } from "../domain/types";
import { mergeSeed, type SeedMenu } from "./seed";

const INTRO = `# แท็กเมนูตั้งต้น

ไฟล์นี้ต้องตรงกับ \`src/data/seedMenus.ts\` เสมอ มีเทสต์เทียบให้ แท็กอิงสูตรทั่วไป ถ้าแพ้อาหารให้ถามร้านทุกครั้ง

**หลักที่ใช้ติดแท็ก**

- น้ำซุปก๋วยเตี๋ยว สุกี้น้ำ และโจ๊ก ถือว่าต้มจากกระดูกหมู จึงมีหมูเสมอแม้เลือกเนื้ออื่น
- พริกแกงถือว่ามีกะปิ และน้ำพริกเผาถือว่ามีกุ้งแห้งกับกะปิ
- เต้าเจี้ยวนับเป็นซีอิ๊ว ส่วนไตปลาและน้ำบูดูนับเป็นปลาร้า
- เมนูที่บางร้านใส่บางร้านไม่ใส่ ให้ถือว่าใส่
- งบต่อจาน: ถูกไม่เกินราว 60 บาท กลางราว 60–120 บาท แพงเกิน 120 บาท
- ยังไม่มีแท็กของกะทิ เครื่องใน เลือด ผงชูรส และผัก ถ้าไม่กินสิ่งเหล่านี้ต้องพิมพ์เพิ่มเองในแอป`;

const list = (items: string[]) => items.join(", ") || "-";
const ingredients = (items: Ingredient[]) => list(items.map((item) => INGREDIENT_LABELS[item]));

function row(menu: SeedMenu): string {
  const cells = [
    menu.name,
    list(menu.proteinOptions.map((protein) => PROTEIN_LABELS[protein])),
    ingredients(menu.contains),
    menu.addOns.map((addOn) => `${addOn.name} (${ingredients(addOn.contains)})`).join("; ") || "-",
    list(menu.spiceOptions.map((spice) => SPICE_LABELS[spice])),
    PRICE_LABELS[menu.price],
    list(menu.sources.map((source) => SOURCE_LABELS[source])),
    `\`${menu.id}\``,
  ];
  return `| ${cells.join(" | ")} |`;
}

function categorySection(category: Category, menus: SeedMenu[]): string {
  return [
    `### ${CATEGORY_LABELS[category]}`,
    "",
    "| เมนู | เนื้อที่เลือกได้ | ส่วนผสมประจำ | ของเพิ่ม | ความเผ็ด | งบ | ที่มา | id |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ...menus.filter((menu) => menu.category === category).map(row),
  ].join("\n");
}

function ingredientSection(ingredient: Ingredient, menus: MenuItem[]): string {
  const check = (menu: MenuItem, level: Exclusion["level"]) =>
    applyExclusions(menu, [{ target: { kind: "builtin", ingredient }, level, allowedSeasonings: [] }]).status;
  const cut = (level: Exclusion["level"]) => menus.filter((menu) => check(menu, level) === "blocked");
  const always = cut("dislike");
  const optional = menus.filter(
    (menu) =>
      !always.includes(menu) &&
      (menu.proteinOptions.some((protein) => PROTEIN_INGREDIENTS[protein].includes(ingredient)) ||
        menu.addOns.some((addOn) => addOn.contains.includes(ingredient))),
  );
  const seasonings = SEASONINGS.filter((seasoning) => SEASONING_SOURCES[seasoning].some((source) => source === ingredient));
  const lines = [
    `### ${INGREDIENT_LABELS[ingredient]}`,
    "",
    `- มีเสมอ (${always.length}): ${list(always.map((menu) => menu.name))}`,
    `- มีเฉพาะบางตัวเลือก (${optional.length}): ${list(optional.map((menu) => menu.name))}`,
  ];
  if (seasonings.length > 0) lines.push(`- ถ้าตั้งเป็นแพ้ จะตัดเมนูที่มี ${ingredients(seasonings)} ด้วย`);
  lines.push(`- เหลือสุ่มได้จาก ${menus.length}: ไม่ชอบ ${menus.length - always.length}, แพ้ ${menus.length - cut("allergy").length}`);
  return lines.join("\n");
}

export function renderTagDocument(seedMenus: SeedMenu[]): string {
  const menus = seedMenus.map((seed) => mergeSeed(undefined, seed));
  const categories = Object.keys(CATEGORY_LABELS) as Category[];
  return [
    INTRO,
    "## ดูตามเมนู",
    ...categories.map((category) => categorySection(category, seedMenus)),
    "## ดูตามส่วนผสม",
    ...[...MAIN_INGREDIENTS, ...SEASONINGS].map((ingredient) => ingredientSection(ingredient, menus)),
  ].join("\n\n") + "\n";
}
```

- [ ] **Step 3: เขียนเทสต์ที่ยังไม่ผ่าน**

```ts
// src/data/seedMenus.test.ts
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { applyExclusions } from "../domain/exclusions";
import type { Ingredient } from "../domain/types";
import { seedMenuSchema } from "./schemas";
import { mergeSeed } from "./seed";
import { SEED_MENUS } from "./seedMenus";
import { renderTagDocument } from "./tagDocument";

const always = (ingredient: Ingredient) =>
  SEED_MENUS.filter((seed) => {
    const exclusion = { target: { kind: "builtin" as const, ingredient }, level: "dislike" as const, allowedSeasonings: [] };
    return applyExclusions(mergeSeed(undefined, seed), [exclusion]).status === "blocked";
  }).map((menu) => menu.name);

describe("เมนูตั้งต้น", () => {
  test("ครบ 82 เมนูตามจำนวนแต่ละประเภท", () => {
    const counts = Object.fromEntries(
      ["rice", "noodle", "curry", "stirfry", "salad", "dip"].map((category) => [
        category, SEED_MENUS.filter((menu) => menu.category === category).length,
      ]),
    );
    expect(counts).toEqual({ rice: 18, noodle: 16, curry: 14, stirfry: 14, salad: 14, dip: 6 });
    expect(SEED_MENUS).toHaveLength(82);
  });
  test("ผ่าน schema ทุกเมนู", () => {
    expect(SEED_MENUS.filter((menu) => !seedMenuSchema.safeParse(menu).success)).toEqual([]);
  });
  test("ไม่มี id หรือชื่อซ้ำ", () => {
    expect(new Set(SEED_MENUS.map((menu) => menu.id)).size).toBe(82);
    expect(new Set(SEED_MENUS.map((menu) => menu.name)).size).toBe(82);
  });
  test("ตรงกับตารางแท็กที่เจ้าของตรวจ", () => {
    const approved = readFileSync(new URL("../../docs/seed-menu-tags.md", import.meta.url), "utf8");
    expect(renderTagDocument(SEED_MENUS)).toBe(approved.replaceAll("\r\n", "\n"));
  });
  test.each<[RegExp, Ingredient]>([
    [/หมู/, "pork"], [/ไก่/, "chicken"], [/เป็ด/, "duck"], [/ไข่/, "egg"], [/กุ้ง/, "shrimp"], [/ปู/, "crab"],
    [/^ปลา|มันปลา|ไตปลา/, "fish"], [/ปลาร้า/, "fermented_fish"], [/กะปิ/, "shrimp_paste"], [/น้ำมันหอย/, "oyster_sauce"],
    [/เต้าหู้|เต้าเจี้ยว/, "soy"], [/เม็ดมะม่วง/, "tree_nut"], [/บะหมี่|มาม่า/, "wheat"],
  ])("ชื่อที่มี %s ต้องมีแท็ก %s เสมอ", (pattern, ingredient) => {
    const named = SEED_MENUS.map((menu) => menu.name).filter((name) => pattern.test(name));
    expect(named.length).toBeGreaterThan(0);
    expect(always(ingredient)).toEqual(expect.arrayContaining(named));
  });
});
```

- [ ] **Step 4: รันให้เห็นว่าไม่ผ่าน** `npx vitest run src/data/seedMenus.test.ts` ต้อง FAIL เพราะไม่พบ `./seedMenus`

- [ ] **Step 5: เขียน `seedMenus.ts`** ให้ตรงกับตาราง "ดูตามเมนู" ใน `docs/seed-menu-tags.md` ทั้งลำดับเมนูและลำดับค่าในแต่ละช่อง จะแปลงด้วยสคริปต์ชั่วคราวนอก repo ก็ได้ ของเพิ่มที่ใช้ซ้ำให้ประกาศครั้งเดียวแล้วอ้างถึง

- [ ] **Step 6: รันให้ผ่าน** `npx vitest run src/data/seedMenus.test.ts src/domain/label.test.ts` ต้อง PASS

- [ ] **Step 7: Commit** `feat: add 82 seed menus`

---

### Task 3: ฐานข้อมูลและการเตรียมข้อมูล

**Files:**
- Create: `src/data/db.ts`
- Test: `src/data/db.test.ts`

**Interfaces:**
- Consumes: `mergeSeed`, `SeedMenu`, `SEED_MENUS`, `SEED_VERSION`
- Produces:

```ts
export const DATABASE_NAME = "thai-food-menu-randomizer";
export type SettingsRecord = Settings & { key: "settings" }; // มีแถวเดียว
export const DEFAULT_SETTINGS: Settings; // restDays 3, shakeEnabled true, onboarded false, seedVersion 0, array ว่าง
export class AppDatabase extends Dexie {
  menus: EntityTable<MenuItem, "id">;
  collections: EntityTable<Collection, "id">;
  history: EntityTable<HistoryEntry, "id">;
  customIngredients: EntityTable<CustomIngredient, "id">;
  settings: EntityTable<SettingsRecord, "key">;
  constructor(name?: string);
}
export function prepareDatabase(db: AppDatabase, seedMenus?: SeedMenu[], seedVersion?: number): Promise<void>;
```

- [ ] **Step 1: เขียนเทสต์ที่ยังไม่ผ่าน**

```ts
// src/data/db.test.ts
import "fake-indexeddb/auto";
import { afterEach, beforeEach, expect, test } from "vitest";
import { makeMenu } from "../domain/testFixtures";
import { AppDatabase, DEFAULT_SETTINGS, prepareDatabase } from "./db";
import type { SeedMenu } from "./seed";
import { SEED_VERSION } from "./seedMenus";

let db: AppDatabase;
beforeEach(() => { db = new AppDatabase("test"); });
afterEach(() => db.delete());

const seed = (id: string, overrides: Partial<SeedMenu> = {}): SeedMenu => ({
  id, name: id, category: "rice", proteinOptions: ["none"], spiceOptions: [0], addOns: [], contains: [], price: 1,
  sources: ["buy"], ...overrides,
});

test("เปิดครั้งแรกได้ 82 เมนูและค่าเริ่มต้น", async () => {
  await prepareDatabase(db);
  expect(await db.menus.count()).toBe(82);
  expect(await db.settings.toArray()).toEqual([{ ...DEFAULT_SETTINGS, key: "settings", seedVersion: SEED_VERSION }]);
  expect(DEFAULT_SETTINGS).toMatchObject({ restDays: 3, exclusions: [], shakeEnabled: true, onboarded: false });
});

test("ปิดแล้วเปิดใหม่ ข้อมูลของผู้ใช้ยังอยู่", async () => {
  await prepareDatabase(db);
  await db.menus.update("seed-pad-thai", { favorite: true, hidden: true });
  await db.menus.add(makeMenu({ id: "mine", origin: "user" }));
  await db.settings.update("settings", { restDays: 7 });
  db.close();
  db = new AppDatabase("test");
  await prepareDatabase(db);
  expect(await db.menus.count()).toBe(83);
  expect(await db.menus.get("seed-pad-thai")).toMatchObject({ favorite: true, hidden: true });
  expect((await db.settings.get("settings"))?.restDays).toBe(7);
});

test("อัปเดตชุดตั้งต้น แก้แท็กที่ผิดและเพิ่มเมนูใหม่ โดยไม่ทับที่ผู้ใช้แก้", async () => {
  await prepareDatabase(db, [seed("seed-a"), seed("seed-b")], 1);
  await db.menus.update("seed-a", { name: "ชื่อของฉัน", editedFields: ["name"] });
  const fixed = { contains: ["peanut" as const] };
  await prepareDatabase(db, [seed("seed-a", fixed), seed("seed-b", fixed), seed("seed-c")], 2);
  expect(await db.menus.get("seed-a")).toMatchObject({ name: "ชื่อของฉัน", contains: ["peanut"] });
  expect(await db.menus.get("seed-b")).toMatchObject({ name: "seed-b", contains: ["peanut"] });
  expect(await db.menus.count()).toBe(3);
  expect((await db.settings.get("settings"))?.seedVersion).toBe(2);
});

test("แก้แท็กแต่ลืมเพิ่มเลขเวอร์ชัน ผู้ใช้ยังได้แท็กใหม่", async () => {
  await prepareDatabase(db, [seed("seed-a")], 1);
  await prepareDatabase(db, [seed("seed-a", { contains: ["peanut"] })], 1);
  expect((await db.menus.get("seed-a"))?.contains).toEqual(["peanut"]);
});

test("แอปรุ่นเก่าไม่ถอยข้อมูลของรุ่นใหม่", async () => {
  await prepareDatabase(db, [seed("seed-a", { contains: ["peanut"] })], 2);
  await prepareDatabase(db, [seed("seed-a")], 1);
  expect((await db.menus.get("seed-a"))?.contains).toEqual(["peanut"]);
  expect((await db.settings.get("settings"))?.seedVersion).toBe(2);
});

test("อัปเดตล้มกลางทาง ข้อมูลเดิมอยู่ครบ", async () => {
  await prepareDatabase(db, [seed("seed-a")], 1);
  const broken = seed("seed-b", { name: (() => "เก็บไม่ได้") as unknown as string });
  await expect(prepareDatabase(db, [seed("seed-a", { name: "ใหม่" }), broken], 2)).rejects.toThrow();
  expect((await db.menus.toArray()).map((menu) => menu.name)).toEqual(["seed-a"]);
  expect((await db.settings.get("settings"))?.seedVersion).toBe(1);
});

test("เปิดสองแท็บพร้อมกันครั้งแรก", async () => {
  const other = new AppDatabase("test");
  await Promise.all([prepareDatabase(db), prepareDatabase(other)]);
  expect(await db.menus.count()).toBe(82);
  expect(await db.settings.count()).toBe(1);
  other.close();
});
```

- [ ] **Step 2: รันให้เห็นว่าไม่ผ่าน** `npx vitest run src/data/db.test.ts` ต้อง FAIL เพราะไม่พบ `./db`

- [ ] **Step 3: เขียน `db.ts`** ใช้ schema เวอร์ชัน 1: `menus: "id"`, `collections: "id"`, `history: "id, menuId, eatenAt"`, `customIngredients: "id"`, `settings: "key"` ให้ `prepareDatabase` ทำทุกอย่างใน transaction `rw` เดียว หยุดเมื่อ `seedVersion` ในเครื่องใหม่กว่าของแอป นอกนั้นรวมชุดตั้งต้นทุกครั้งแม้เลขเวอร์ชันเท่าเดิม

- [ ] **Step 4: รันให้ผ่าน** คำสั่งเดิมต้อง PASS

- [ ] **Step 5: Commit** `feat: add local database and seeding`

---

### Task 4: บันทึกการแก้เมนู

**Files:**
- Create: `src/data/menus.ts`
- Test: `src/data/menus.test.ts`

**Interfaces:**
- Consumes: `AppDatabase`, `prepareDatabase`, `SEED_FIELDS`, `SeedField`
- Produces: `MenuEdits = Partial<Pick<MenuItem, SeedField | "customContains" | "ingredientsKnown" | "favorite" | "hidden">>` และ `saveMenuEdits(db: AppDatabase, id: string, edits: MenuEdits): Promise<void>`

การแก้เมนูจากหน้าจอในเฟส 3 และ 4 ต้องผ่านฟังก์ชันนี้เสมอ เพราะเป็นที่เดียวที่จดว่าผู้ใช้แก้ช่องไหน

- [ ] **Step 1: เขียนเทสต์ที่ยังไม่ผ่าน**

```ts
// src/data/menus.test.ts
import "fake-indexeddb/auto";
import { afterEach, beforeEach, expect, test } from "vitest";
import { makeMenu } from "../domain/testFixtures";
import { AppDatabase } from "./db";
import { saveMenuEdits } from "./menus";

let db: AppDatabase;
const egg = { name: "ไข่ดาว", contains: ["egg" as const] };
const menu = makeMenu({
  id: "seed-a", name: "เดิม", proteinOptions: ["pork", "chicken"], spiceOptions: [1, 2], addOns: [egg], contains: ["fish_sauce"],
});
beforeEach(async () => {
  db = new AppDatabase("test-menus");
  await db.menus.add(menu);
});
afterEach(() => db.delete());

test("จดเฉพาะช่องที่ค่าเปลี่ยนจริง และสะสมจากครั้งก่อน", async () => {
  await saveMenuEdits(db, "seed-a", { name: "ใหม่", price: 1, contains: ["fish_sauce"] });
  expect(await db.menus.get("seed-a")).toEqual({ ...menu, name: "ใหม่", editedFields: ["name"] });
  await saveMenuEdits(db, "seed-a", { contains: ["fish_sauce", "peanut"] });
  expect((await db.menus.get("seed-a"))?.editedFields).toEqual(["name", "contains"]);
});

test("บันทึกฟอร์มโดยไม่แก้ หรือแค่สลับลำดับ ไม่นับว่าแก้", async () => {
  const { name, category, addOns, contains, price, sources } = menu;
  await saveMenuEdits(db, "seed-a", {
    name, category, addOns: structuredClone(addOns), contains, price, sources: [...sources].reverse(),
    proteinOptions: ["chicken", "pork"], spiceOptions: [2, 1],
  });
  expect((await db.menus.get("seed-a"))?.editedFields).toEqual([]);
});

test("แก้ของเพิ่มนับว่าแก้", async () => {
  await saveMenuEdits(db, "seed-a", { addOns: [{ ...egg, contains: ["egg", "fish_sauce"] }] });
  expect((await db.menus.get("seed-a"))?.editedFields).toEqual(["addOns"]);
});

test("กดโปรด ซ่อน หรือติดแท็กเอง ไม่นับว่าแก้", async () => {
  const own = { favorite: true, hidden: true, customContains: ["c1"] };
  await saveMenuEdits(db, "seed-a", own);
  expect(await db.menus.get("seed-a")).toEqual({ ...menu, ...own });
});

test("เมนูที่ผู้ใช้เพิ่มเองไม่ต้องจดช่องที่แก้", async () => {
  await db.menus.add(makeMenu({ id: "mine", origin: "user" }));
  await saveMenuEdits(db, "mine", { name: "ใหม่", ingredientsKnown: true });
  expect(await db.menus.get("mine")).toMatchObject({ name: "ใหม่", editedFields: [] });
});

test("ไม่พบเมนู แจ้ง error และไม่สร้างเมนูใหม่", async () => {
  await expect(saveMenuEdits(db, "missing", { name: "x" })).rejects.toThrow("missing");
  expect(await db.menus.count()).toBe(1);
});
```

- [ ] **Step 2: รันให้เห็นว่าไม่ผ่าน** `npx vitest run src/data/menus.test.ts` ต้อง FAIL เพราะไม่พบ `./menus`

- [ ] **Step 3: เขียน `saveMenuEdits`** อ่านและเขียนใน transaction เดียว เทียบ array โดยไม่สนลำดับ

- [ ] **Step 4: รันให้ผ่าน** คำสั่งเดิมต้อง PASS

- [ ] **Step 5: Commit** `feat: track user edits on seed menus`

---

### Task 5: ต่อกับแอปและตรวจทั้งเฟส

**Files:**
- Modify: `src/App.tsx`, `src/main.tsx`, `docs/thai-menu-randomizer-plan.md`

**Interfaces:**
- Consumes: `AppDatabase`, `prepareDatabase`
- Produces: `App({ status }: { status: AppStatus })` โดย `AppStatus = { kind: "loading" } | { kind: "ready"; menuCount: number } | { kind: "failed" }`

หน้าจอนี้เป็นของชั่วคราวให้เจ้าของเห็นว่าข้อมูลใช้ได้จริง เฟส 3 จะแทนที่ด้วยหน้าสุ่ม

- [ ] **Step 1: แก้ `App.tsx`** แสดงหัวข้อเดิมและข้อความตามสถานะ
  - `loading`: กำลังเตรียมเมนู
  - `ready`: มีเมนูพร้อมสุ่ม {menuCount} เมนู
  - `failed`: เปิดข้อมูลในเครื่องไม่ได้ ถ้าใช้โหมดไม่ระบุตัวตนอยู่ ให้เปิดในโหมดปกติ

- [ ] **Step 2: แก้ `main.tsx`** สร้าง `AppDatabase` ตัวเดียว แสดง `loading` แล้วรอ `prepareDatabase` และนับเมนูก่อนแสดง `ready` ถ้า error ให้ `console.error` และแสดง `failed` จากนั้นเรียก `navigator.storage?.persist?.()` โดยไม่รอผลและไม่ให้ error ของมันกระทบแอป

- [ ] **Step 3: ตรวจในเบราว์เซอร์จริง** เปิด `npm run dev` ต้องเห็น "มีเมนูพร้อมสุ่ม 82 เมนู" แล้วรีเฟรชต้องยังได้ 82 รายงานตรง ๆ ว่าตรวจด้วยวิธีไหน

- [ ] **Step 4: ตรวจทั้งเฟส** `npm run lint`, `npm test` และ `npm run build` ต้องจบด้วย exit 0, `grep -rn "data/" src/domain` ต้องไม่พบ import จาก `src/data` และ `grep -rl tagDocument src` ต้องพบเฉพาะ `tagDocument.ts` กับ `seedMenus.test.ts`

- [ ] **Step 5: Commit** `feat: prepare menu data on startup` ติ๊กเกณฑ์เฟส 2 ข้อที่ตรวจแล้วในแผนหลัก ยกเว้นข้อที่เจ้าของต้องตรวจแท็กเอง จากนั้นรายงานผลและหยุดรอก่อนเริ่มเฟส 3

## เกณฑ์ตรวจรับเฟส 2 อยู่ที่ไหน

| เกณฑ์ในแผนหลัก | Task |
| --- | --- |
| Dexie และ 82 เมนูผ่าน Zod ไม่มี id หรือชื่อซ้ำ | 1, 2, 3 |
| เปิดซ้ำหรืออัปเดตแล้วการแก้ไขยังอยู่ | 1, 3, 4 |
| แก้แท็กแล้วเมนูที่ไม่ได้แก้ช่องนั้นได้แท็กใหม่ | 1, 3 |
| ตารางแท็กให้เจ้าของตรวจ | `docs/seed-menu-tags.md` ส่งพร้อมแผนนี้ |
