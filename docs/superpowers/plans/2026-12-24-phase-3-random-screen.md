# เฟส 3: หน้าสุ่ม Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**สถานะ:** เจ้าของอนุมัติแล้ว กำลังดำเนินการ

**Goal:** เปิดแอปมาเจอหน้าสุ่มตามแบบที่เจ้าของเลือก สุ่มได้ในแตะเดียว กรองและเลือกขอบเขตได้ เห็นคำเตือนกับเมนูที่ถูกตัด และเลือกสีได้ 4 สี

**Architecture:** `App` อ่านข้อมูลทั้งหมดเป็น `Snapshot` ด้วย `useLiveQuery` และเก็บ `Session` (ขอบเขต ตัวกรอง รอบ) ไว้เหนือแท็บ กติกาของหน้าจออยู่ใน `session.ts` ซึ่งเป็นฟังก์ชันล้วน ผลที่สุ่มไว้จำเงื่อนไขตอนสุ่มด้วย เมื่อเงื่อนไขปัจจุบันไม่ตรงจึงเริ่มรอบใหม่เองโดยไม่ต้องสั่งล้างจากทุกจุดที่แก้ข้อมูล

**Tech Stack:** เพิ่ม `dexie-react-hooks`, `@fontsource/mitr`, `@fontsource/anuphan` และสำหรับทดสอบ `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`, `jsdom`

**Spec:** [docs/thai-menu-randomizer-plan.md](../../thai-menu-randomizer-plan.md) หัวข้อ "กติกาการสุ่ม", "หน้าจอและพฤติกรรม" และ "เฟส 3"

**แบบหน้าจอ:** [docs/design/random-screen/](../../design/random-screen/) มีภาพหน้าจอ (`screens.png`) ภาพวาด และ CSS ที่ใช้ได้เลย

## Global Constraints

- ข้อความบนหน้าจอเป็นภาษาไทย ชื่อตัวแปรและไฟล์เป็นภาษาอังกฤษ
- ห้ามเพิ่มฟีเจอร์นอกรายการ เฟสนี้ไม่มีการเขย่า แท็บเมนู แท็บชุด หรือหน้าไม่กินสิ่งนี้
- แอปห้ามผ่อนรายการ "ไม่กินสิ่งนี้" เอง มีแต่ผู้ใช้ที่ยืนยันรายเมนูได้
- ห้ามส่งข้อมูลออกนอกเครื่อง แอปต้องไม่เรียกเว็บอื่นเลย รวมถึงตัวอักษร
- `src/domain/` ห้ามใช้ `Math.random`, `Date.now` หรือ import จาก `src/data/`
- รองรับจอกว้าง 360 px, ปุ่มอย่างน้อย 44 × 44 px และทั้งธีมสว่างและมืด
- ห้ามเขียนว่าเจ้าของแพ้หรือไม่กินอะไรลงในโค้ด เทสต์ เอกสาร หรือข้อความ commit
- ห้ามใส่ `Co-Authored-By` และห้ามนำแอปขึ้น GitHub Pages
- ห้ามแก้เทสต์ให้ตรงกับโค้ด ถ้าคิดว่าเทสต์ผิดให้รายงาน

## Review Focus

1. รายการไม่กินเปลี่ยนขณะผลเดิมยังแสดงอยู่: ผลเดิมต้องหายไป ไม่ค้างให้กด "เอาอันนี้" (Task 2)
2. กด "เอาอันนี้" รัว: ประวัติต้องมีรายการเดียว (Task 4)
3. สลับแท็บกลางรอบ: ผลและจำนวนครั้งที่ขอใหม่ต้องยังอยู่ (Task 4)
4. บันทึกลงเครื่องไม่ได้: ต้องบอกผู้ใช้และกดใหม่ได้ ไม่ขึ้นว่าบันทึกแล้ว (Task 4)
5. ข้อมูลที่บันทึกก่อนมีช่องสี: เปิดต่อได้และได้สีใบเตย (Task 1)

---

### Task 1: คำบนหน้าจอและการอ่านเขียนข้อมูล

**Files:**
- Create: `src/data/snapshot.ts`
- Modify: `src/domain/types.ts`, `src/domain/label.ts`, `src/data/db.ts`, `src/data/menus.ts`
- Test: `src/data/snapshot.test.ts` และเพิ่มใน `src/domain/label.test.ts`, `src/data/menus.test.ts`

**Interfaces:**
- Produces จาก `types.ts`: `THEMES = ["pandan", "taro", "pink", "tea"] as const`, `Theme` และ `Settings.theme: Theme` ส่วน `DEFAULT_SETTINGS.theme` เป็น `"pandan"`
- Produces จาก `label.ts`:
  - `optionLabels(menu: MenuItem, result: PickResult): string[]` คือส่วนหลังชื่อเมนูของ `buildLabel` และให้ `buildLabel` เรียกใช้
  - `reasonText(reason: CutReason, customNames?: CustomNames): string`
  - `customAllergyNote(exclusions: Exclusion[], customNames?: CustomNames): string | null`
- Produces จาก `menus.ts`: `undoConfirmedSafe(db: AppDatabase, id: string): Promise<void>` เรียกผ่าน `updateMenu`
- Produces จาก `snapshot.ts`:

```ts
export type Snapshot = {
  menus: MenuItem[];
  collections: Collection[];
  history: HistoryEntry[];
  customNames: CustomNames;
  settings: Settings;
};
export function loadSnapshot(db: AppDatabase): Promise<Snapshot>;
export function saveSettings(db: AppDatabase, changes: Partial<Settings>): Promise<void>;
export function recordMeal(db: AppDatabase, meal: Omit<HistoryEntry, "id">): Promise<void>;
```

- [ ] **Step 1: เพิ่มเทสต์ท้าย `label.test.ts` และ `menus.test.ts`** พร้อม import ที่ใช้

```ts
// src/domain/label.test.ts
test("ยืนยันเมนูที่ยังไม่ระบุส่วนผสม ใช้ประโยคแยกจากส่วนผสมที่มีแน่", () => {
  expect(
    warningTexts([
      { kind: "confirmed", hazard: "unverified:shrimp" }, { kind: "confirmed", hazard: "unverified:custom:c1" },
      { kind: "confirmed", hazard: "shrimp_paste" },
    ], { c1: "ผักชี" }),
  ).toEqual(["คุณยืนยันว่ากินได้: กะปิ", "ยังไม่ระบุส่วนผสม อาจมีกุ้งหรือผักชี แต่คุณยืนยันว่ากินได้"]);
});
test("เหตุผลที่ตัดบอกทั้งความแน่นอนและระดับ", () => {
  expect(reasonText(reason("shrimp_paste"))).toBe("มีกะปิ (แพ้)");
  expect(reasonText(reason("peanut", { certain: false }))).toBe("บางร้านใส่ถั่วลิสง (แพ้)");
  expect(reasonText(reason("protein:pork", { level: "dislike" }))).toBe("มีหมู (ไม่ชอบ)");
  expect(reasonText(reason("custom:c1"), { c1: "ผักชี" })).toBe("มีผักชี (แพ้)");
  expect(reasonText(reason("unverified:shrimp"))).toBe("อาจมีกุ้ง (ยังไม่ระบุส่วนผสม)");
});
test("รายละเอียดในผลไม่รวมชื่อเมนู", () => {
  expect(optionLabels(kaprao, result({ protein: "chicken", spice: 2, addOn: { name: "ไข่ดาว", contains: ["egg"] } }))).toEqual(["ไก่", "เผ็ดกลาง", "ไข่ดาว"]);
  expect(optionLabels(makeMenu(), result({ protein: "none", spice: 0 }))).toEqual([]);
});
test("เตือนสิ่งที่พิมพ์เองเฉพาะระดับแพ้", () => {
  const custom = (customId: string) => ({ target: { kind: "custom" as const, customId } });
  const names = { c1: "ผักชี", c2: "โหระพา" };
  expect(customAllergyNote([allergy("peanut"), { ...dislike("peanut"), ...custom("c1") }], names)).toBeNull();
  expect(customAllergyNote([allergy("peanut", custom("c1")), allergy("peanut", custom("c2"))], names))
    .toBe("แอปยังไม่รู้ว่าเมนูไหนมีผักชีหรือโหระพา จะตัดเฉพาะเมนูที่คุณติดแท็กเอง");
});
```

```ts
// src/data/menus.test.ts
test("ยกเลิกการยืนยันล้างทุกเหตุผลของเมนูนั้น และไม่นับว่าแก้เมนู", async () => {
  await db.menus.add({ ...menu, id: "seed-b", confirmedSafe: [reason("fish")] });
  await confirmSafe(db, "seed-a", [reason("peanut"), reason("shrimp")]);
  await undoConfirmedSafe(db, "seed-a");
  expect(await db.menus.get("seed-a")).toEqual(menu);
  expect((await db.menus.get("seed-b"))?.confirmedSafe).toEqual([reason("fish")]);
});
```

- [ ] **Step 2: สร้าง `snapshot.test.ts`**

```ts
// src/data/snapshot.test.ts
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { makeMenu } from "../domain/testFixtures";
import { AppDatabase, DEFAULT_SETTINGS, prepareDatabase, type SettingsRecord } from "./db";
import { loadSnapshot, recordMeal, saveSettings } from "./snapshot";

let db: AppDatabase;
beforeEach(() => { db = new AppDatabase(`snapshot-${crypto.randomUUID()}`); });
afterEach(() => db.delete());

describe("loadSnapshot", () => {
  test("อ่านครบทุกตาราง และแปลงสิ่งที่พิมพ์เองเป็นตารางชื่อ", async () => {
    const menu = makeMenu();
    const meal = { id: "h", menuId: "menu", eatenAt: 1, label: "x" };
    await db.menus.add(menu);
    await db.collections.add({ id: "c", name: "ชุด", menuIds: ["menu"] });
    await db.history.add(meal);
    await db.customIngredients.add({ id: "k", name: "ผักชี" });
    await db.settings.add({ ...DEFAULT_SETTINGS, restDays: 5, key: "settings" });
    expect(await loadSnapshot(db)).toMatchObject({
      menus: [menu], collections: [{ id: "c", name: "ชุด", menuIds: ["menu"] }], history: [meal],
      customNames: { k: "ผักชี" }, settings: { restDays: 5 },
    });
  });
  test("เรียงเมนูและชุดตามชื่อไทย ไม่ใช่ตาม id", async () => {
    await db.menus.bulkAdd([makeMenu({ id: "1", name: "มัสมั่น" }), makeMenu({ id: "2", name: "เกี๊ยว" }), makeMenu({ id: "3", name: "ข้าวผัด" })]);
    await db.collections.bulkAdd([{ id: "1", name: "มื้อดึก", menuIds: [] }, { id: "2", name: "กลางวัน", menuIds: [] }]);
    const { menus, collections } = await loadSnapshot(db);
    expect(menus.map(({ name }) => name)).toEqual(["เกี๊ยว", "ข้าวผัด", "มัสมั่น"]);
    expect(collections.map(({ name }) => name)).toEqual(["กลางวัน", "มื้อดึก"]);
  });
  test("การตั้งค่าที่บันทึกก่อนมีช่องสี ได้สีเริ่มต้น", async () => {
    const old: Partial<SettingsRecord> = { ...DEFAULT_SETTINGS, restDays: 7, key: "settings" };
    delete old.theme;
    await db.settings.add(old as SettingsRecord);
    expect((await loadSnapshot(db)).settings).toMatchObject({ theme: "pandan", restDays: 7 });
  });
});

describe("บันทึก", () => {
  test("แก้เฉพาะช่องที่ส่งมา และค่าอยู่ต่อหลังเปิดแอปใหม่", async () => {
    await prepareDatabase(db);
    await saveSettings(db, { restDays: 7 });
    await saveSettings(db, { theme: "taro" });
    await prepareDatabase(db);
    expect(await db.settings.get("settings")).toMatchObject({ theme: "taro", restDays: 7, shakeEnabled: true });
  });
  test("บันทึกค่าเดิมซ้ำได้ แต่ฟ้องเมื่อยังไม่มีการตั้งค่า", async () => {
    await expect(saveSettings(db, { theme: "tea" })).rejects.toThrow();
    await prepareDatabase(db);
    await saveSettings(db, { theme: "tea" });
    await expect(saveSettings(db, { theme: "tea" })).resolves.toBeUndefined();
  });
  test("บันทึกมื้อเดียวกันสองครั้งเป็นคนละรายการ", async () => {
    await recordMeal(db, { menuId: "a", eatenAt: 1, label: "a" });
    await recordMeal(db, { menuId: "a", eatenAt: 1, label: "a" });
    expect(await db.history.count()).toBe(2);
  });
});
```

- [ ] **Step 3: รันเทสต์ให้เห็นว่าไม่ผ่าน**

Run: `npx vitest run src/domain/label.test.ts src/data`
Expected: FAIL เพราะยังไม่มี `reasonText`, `undoConfirmedSafe` และ `./snapshot`

- [ ] **Step 4: เขียนโค้ดให้ผ่าน**

- `loadSnapshot` อ่านทุกตารางใน transaction แบบอ่านอย่างเดียวครั้งเดียว เรียงเมนูและชุดด้วย `localeCompare(…, "th")` และเติมค่าเริ่มต้นด้วย `{ ...DEFAULT_SETTINGS, ...saved }` จึงไม่ต้องแปลงฐานข้อมูล
- `saveSettings` ใช้ `db.settings.update` เพื่อไม่ทับช่องอื่น ถ้าไม่มีแถวให้แก้ให้ throw
- `recordMeal` สร้าง id ด้วย `crypto.randomUUID()`
- `warningTexts` แยกการยืนยันที่ขึ้นต้นด้วย `unverified:` ออกเป็นประโยคของตัวเองตามเทสต์

- [ ] **Step 5: ตรวจแล้ว commit**

Run: `npm test; npm run lint; npm run typecheck`
Expected: ผ่านทั้งหมด

```bash
git add src
git commit -m "feat: load screen data and explain cut menus"
```

---

### Task 2: กติกาของรอบบนหน้าจอ

**Files:**
- Create: `src/features/random/session.ts`
- Test: `src/features/random/session.test.ts`

**Interfaces:**
- Consumes: `Snapshot` จาก Task 1, `buildPool`, `spin`, `newRound`
- Produces:

```ts
export type ScopeChoice = { kind: "all" } | { kind: "collection"; id: string } | { kind: "picked" };
export type Session = {
  scope: ScopeChoice;
  filters: Filters;
  round: Round;
  conditions: string; // เงื่อนไขตอนสุ่มผลที่แสดงอยู่
  restRelaxed: boolean;
  accepted: boolean;
};
export function newSession(): Session;
export function restart(session: Session): Session;
export function setScope(session: Session, scope: ScopeChoice): Session;
export function setFilters(session: Session, filters: Filters): Session;
export function currentMenu(session: Session, snapshot: Snapshot): MenuItem | null;
export function activeSession(session: Session, snapshot: Snapshot): Session;
export function poolOf(session: Session, snapshot: Snapshot, now: number): Pool;
export function spinSession(previous: Session, snapshot: Snapshot, rng: Rng, now: number): Session;
```

- [ ] **Step 1: เขียนเทสต์**

```ts
// src/features/random/session.test.ts
import { describe, expect, test } from "vitest";
import type { Snapshot } from "../../data/snapshot";
import { DEFAULT_SETTINGS } from "../../data/db";
import { NO_FILTERS } from "../../domain/pick";
import { allergy, makeMenu, seededRng } from "../../domain/testFixtures";
import type { Settings } from "../../domain/types";
import { activeSession, currentMenu, newSession, poolOf, restart, setFilters, setScope, spinSession, type ScopeChoice } from "./session";

const NOW = new Date(2026, 0, 15, 12).getTime();
const menus = ["a", "b", "c", "d", "e"].map((id) => makeMenu({ id, name: id }));
const snapshot = (settings: Partial<Settings> = {}, rest: Partial<Snapshot> = {}): Snapshot => ({
  menus, collections: [{ id: "c1", name: "ชุดหนึ่ง", menuIds: ["b", "c"] }], history: [], customNames: {},
  settings: { ...DEFAULT_SETTINGS, ...settings }, ...rest,
});
const spun = (from = newSession(), data = snapshot()) => spinSession(from, data, seededRng(1), NOW);
const ids = (scope: ScopeChoice, data = snapshot()) =>
  poolOf(setScope(newSession(), scope), data, NOW).matched.map(({ menu }) => menu.id);

describe("ขอบเขต", () => {
  test("ทุกเมนู ชุด และเลือกเอง", () => {
    expect(ids({ kind: "all" })).toEqual(["a", "b", "c", "d", "e"]);
    expect(ids({ kind: "collection", id: "c1" })).toEqual(["b", "c"]);
    expect(ids({ kind: "picked" }, snapshot({ pickedMenuIds: ["d"] }))).toEqual(["d"]);
  });
  test("ชุดที่ถูกลบไปแล้วไม่กลายเป็นทุกเมนู", () => {
    expect(ids({ kind: "collection", id: "gone" })).toEqual([]);
  });
});

describe("รอบ", () => {
  test("ขอใหม่ 3 ครั้งได้เมนูไม่ซ้ำ แล้วครั้งที่ 4 ผลคงเดิม", () => {
    const rng = seededRng(7);
    const steps = [newSession()];
    for (let i = 0; i < 5; i++) steps.push(spinSession(steps.at(-1)!, snapshot(), rng, NOW));
    expect(new Set(steps[4]!.round.shownMenuIds).size).toBe(4);
    expect(steps[4]!.round.rerollsLeft).toBe(0);
    expect(steps[5]).toEqual(steps[4]);
  });
  test("เปลี่ยนขอบเขตหรือตัวกรองแล้วล้างผลและได้สิทธิ์ขอใหม่คืน", () => {
    const filters = { ...NO_FILTERS, spices: [0 as const] };
    for (const changed of [setScope(spun(), { kind: "picked" }), setFilters(spun(), filters)]) {
      expect(changed.round).toEqual({ shownMenuIds: [], current: null, rerollsLeft: 3 });
    }
    expect(setFilters(spun(), filters).filters).toEqual(filters);
  });
  test("เริ่มใหม่แล้วขอบเขตและตัวกรองยังอยู่", () => {
    const filters = { ...NO_FILTERS, spices: [0 as const] };
    const before = spun(setFilters(setScope(newSession(), { kind: "collection", id: "c1" }), filters));
    expect(before.round.current).not.toBeNull();
    expect(restart({ ...before, accepted: true })).toMatchObject({
      scope: { kind: "collection", id: "c1" }, filters, accepted: false, restRelaxed: false, round: { current: null, shownMenuIds: [] },
    });
  });
  test("รายการไม่กินเปลี่ยนกลางรอบ ผลเดิมใช้ไม่ได้และการสุ่มครั้งถัดไปนับเป็นครั้งแรก", () => {
    const changed = snapshot({ exclusions: [allergy("peanut")] });
    expect(activeSession(spun(), changed).round.current).toBeNull();
    expect(spun(spun(), changed).round).toMatchObject({ rerollsLeft: 3 });
    expect(spun(spun(), changed).round.shownMenuIds).toHaveLength(1);
  });
  test("สมาชิกของชุดหรือเมนูที่ติ๊กเปลี่ยนกลางรอบ เริ่มรอบใหม่", () => {
    const fromSet = spun(setScope(newSession(), { kind: "collection", id: "c1" }));
    const edited = snapshot({}, { collections: [{ id: "c1", name: "ชุดหนึ่ง", menuIds: ["b", "c", "d"] }] });
    expect(activeSession(fromSet, edited).round.current).toBeNull();
    const fromPicked = spun(setScope(newSession(), { kind: "picked" }), snapshot({ pickedMenuIds: ["a"] }));
    expect(activeSession(fromPicked, snapshot({ pickedMenuIds: ["a", "b"] })).round.current).toBeNull();
  });
  test("เมนูในผลถูกซ่อนหรือลบ เริ่มรอบใหม่", () => {
    const session = spun();
    const id = currentMenu(session, snapshot())!.id;
    const hidden = menus.map((menu) => (menu.id === id ? { ...menu, hidden: true } : menu));
    expect(activeSession(session, snapshot({}, { menus: hidden })).round.current).toBeNull();
    expect(activeSession(session, snapshot({}, { menus: menus.filter((menu) => menu.id !== id) })).round.current).toBeNull();
  });
  test("ประวัติ สี และชื่อชุดที่เปลี่ยน ไม่ล้างผล", () => {
    const session = spun();
    const history = [{ id: "h", menuId: "a", eatenAt: NOW, label: "a" }];
    expect(activeSession(session, snapshot({ theme: "tea" }, { history }))).toBe(session);
  });
  test("กดเอาอันนี้แล้ว การสุ่มซ้ำไม่เปลี่ยนผลจนกว่าจะเริ่มใหม่", () => {
    const accepted = { ...spun(), accepted: true };
    expect(spun(accepted)).toBe(accepted);
    expect(spun(restart(accepted)).round.current).not.toBeNull();
  });
  test("สุ่มไม่ได้ ผลและสิทธิ์ขอใหม่คงเดิม", () => {
    const only = snapshot({}, { menus: menus.slice(0, 1) });
    const first = spun(newSession(), only);
    expect(spun(first, only)).toBe(first);
    expect(poolOf(first, only, NOW).fresh).toEqual([]);
  });
  test("ผ่อนช่วงพักเฉพาะเมื่อทุกเมนูพักอยู่", () => {
    const history = menus.map(({ id }) => ({ id, menuId: id, eatenAt: NOW, label: id }));
    expect(spun(newSession(), snapshot({}, { history })).restRelaxed).toBe(true);
    expect(spun(newSession(), snapshot({}, { history: history.slice(1) })).restRelaxed).toBe(false);
  });
});
```

- [ ] **Step 2: รันให้เห็นว่าไม่ผ่าน**

Run: `npx vitest run src/features/random/session.test.ts`
Expected: FAIL เพราะยังไม่มี `./session`

- [ ] **Step 3: เขียน `session.ts`**

- `conditions` คือ `JSON.stringify` ของขอบเขตที่แปลงเป็นรายการ id แล้ว, รายการไม่กิน และตัวกรอง ไม่รวมประวัติกับสี
- `activeSession` คืนค่าเดิมเมื่อ `conditions` ยังตรงและเมนูในผลยังอยู่และไม่ถูกซ่อน ไม่เช่นนั้นคืน `restart(session)`
- `spinSession` เริ่มจาก `activeSession` เสมอ และคืนค่าเดิมเมื่อ `accepted` หรือสุ่มไม่ได้ผล
- ชุดที่หา id ไม่เจอให้เป็นขอบเขตว่าง ห้ามกลายเป็นทุกเมนู

- [ ] **Step 4: ตรวจแล้ว commit**

Run: `npm test; npm run lint; npm run typecheck`
Expected: ผ่านทั้งหมด

```bash
git add src/features
git commit -m "feat: keep a random round tied to its conditions"
```

---

### Task 3: โครงแอป สี และแท็บตั้งค่า

**Files:**
- Move ด้วย `git mv`: `docs/design/random-screen/themes.css` และ `app.css` ไป `src/styles/`, `docs/design/random-screen/art/*.svg` ไป `src/assets/` ยกเว้น `cup.svg`
- Create: `src/components/Cup.tsx`, `FoodArt.tsx`, `BottomSheet.tsx`, `icons.tsx`, `src/features/settings/SettingsScreen.tsx`, `src/features/random/RandomScreen.tsx`, `src/test/setup.ts`
- Modify: `src/App.tsx`, `src/main.tsx`, `vite.config.ts`, `package.json`
- Delete: `docs/design/random-screen/art/cup.svg` หลังย้ายเนื้อหาเข้า `Cup.tsx`
- Test: `src/App.test.tsx`, `src/styles/themes.test.ts`

**Interfaces:**
- Consumes: `loadSnapshot`, `saveSettings`, `newSession`
- Produces:
  - `App({ db, rng = Math.random, now = Date.now }: { db: AppDatabase; rng?: Rng; now?: () => number })`
  - `RandomScreen({ db, snapshot, session, onSession, rng, now })` โดย `onSession: (update: (session: Session) => Session) => void`
  - `BottomSheet({ title, onClose, children })` แผ่นเลือกจากด้านล่าง มีปุ่ม "เสร็จ"
  - `FoodArt({ category, friedEgg = false })` เป็น `<img className="food-art" alt="">` ใช้ `rice-egg.svg` เมื่อ `friedEgg` และเป็นประเภท `rice`
  - `Cup()` เป็น SVG ในหน้า `className="cup"` จาก `cup.svg` โดยเปลี่ยน `fill="#4FA36C"` เป็น `var(--band)`
  - `icons.tsx`: `CaretIcon`, `AskIcon`, `RandomIcon`, `SettingsIcon`

- [ ] **Step 1: ติดตั้งแพ็กเกจและตั้งค่าเทสต์หน้าจอ**

```bash
npm install dexie-react-hooks @fontsource/mitr @fontsource/anuphan
npm install -D @testing-library/react @testing-library/dom @testing-library/user-event jsdom
```

```ts
// vite.config.ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    projects: [
      { extends: true, test: { name: "logic", environment: "node", include: ["src/**/*.test.ts"] } },
      { extends: true, test: { name: "screens", environment: "jsdom", include: ["src/**/*.test.tsx"], setupFiles: ["src/test/setup.ts"] } },
    ],
  },
});
```

```ts
// src/test/setup.ts
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(cleanup);

// jsdom ยังไม่มี showModal และ close ของ <dialog>
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  if (!this.open) return;
  this.open = false;
  this.dispatchEvent(new Event("close"));
};
```

- [ ] **Step 2: เขียนเทสต์**

```ts
// src/styles/themes.test.ts
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { THEMES } from "../domain/types";

const css = readFileSync(new URL("./themes.css", import.meta.url), "utf8");
const [light = "", dark = ""] = css.split("@media (prefers-color-scheme: dark)");

function colors(block: string, theme: string): Record<string, string> {
  const body = block.split(`[data-theme="${theme}"]`)[1]?.match(/\{([^}]*)\}/)?.[1] ?? "";
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map(([, name, hex]) => [name!, hex!]));
}
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (high + 0.05) / (low + 0.05);
}

const PAIRS = [["ink", "bg"], ["ink", "tint"], ["sub", "bg"], ["main", "bg"], ["on-main", "main"], ["warn-ink", "warn"]] as const;

describe.each([["สว่าง", light], ["มืด", dark]])("ธีม%s", (_, block) => {
  test.each([...THEMES])("%s อ่านออกทุกคู่สี", (theme) => {
    const palette = colors(block, theme);
    for (const [text, background] of PAIRS) {
      expect(contrast(palette[text]!, palette[background]!), `${text} บน ${background}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
```

```tsx
// src/App.test.tsx
import "fake-indexeddb/auto";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { App } from "./App";
import { AppDatabase, DEFAULT_SETTINGS } from "./data/db";
import { makeMenu } from "./domain/testFixtures";
import type { Collection, CustomIngredient, HistoryEntry, MenuItem, Settings } from "./domain/types";

const NOW = new Date(2026, 0, 15, 12).getTime();
type Data = {
  menus?: MenuItem[]; settings?: Partial<Settings>; collections?: Collection[];
  history?: HistoryEntry[]; customIngredients?: CustomIngredient[];
};
let db: AppDatabase;

async function open({ menus = [], settings = {}, collections = [], history = [], customIngredients = [] }: Data) {
  db = new AppDatabase(`app-${crypto.randomUUID()}`);
  await db.menus.bulkAdd(menus);
  await db.collections.bulkAdd(collections);
  await db.history.bulkAdd(history);
  await db.customIngredients.bulkAdd(customIngredients);
  await db.settings.add({ ...DEFAULT_SETTINGS, ...settings, key: "settings" });
  // rng เป็น 0 เสมอ: ได้เมนูแรกที่เหลือ ตัวเลือกแรก และของเพิ่มอย่างแรก
  render(<StrictMode><App db={db} rng={() => 0} now={() => NOW} /></StrictMode>);
  await screen.findByRole("heading", { name: "วันนี้กินอะไรดี" });
  return userEvent.setup();
}
afterEach(async () => {
  vi.restoreAllMocks();
  await db.delete();
});

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const named = (...names: string[]) => names.map((name) => makeMenu({ id: `id-${name}`, name }));

test("เลือกสีแล้วเปลี่ยนทันทีและจำไว้", async () => {
  const user = await open({ menus: named("ก") });
  expect(document.documentElement.dataset.theme).toBe("pandan");
  await user.click(button("ตั้งค่า"));
  expect(screen.getAllByRole("radio")).toHaveLength(4);
  await user.click(screen.getByRole("radio", { name: "เผือก" }));
  await waitFor(() => expect(document.documentElement.dataset.theme).toBe("taro"));
  expect((await db.settings.get("settings"))?.theme).toBe("taro");
});
```

- [ ] **Step 3: รันให้เห็นว่าไม่ผ่าน**

Run: `npx vitest run src/App.test.tsx src/styles`
Expected: FAIL เพราะ `App` ยังไม่รับ `db` และยังไม่มี `src/styles/themes.css`

- [ ] **Step 4: สร้างโครงแอป**

- ใช้ class ใน `app.css` ตามเดิม โครงแต่ละหน้าดูจาก `screens.png`
- `App`: `<div className="app">` มี `<main>` กับ `<nav className="tabs" aria-label="เมนูหลัก">` สองแท็บ "สุ่ม" และ "ตั้งค่า" แท็บที่เปิดอยู่ใช้ `aria-current="page"` ระหว่างรอข้อมูลแสดง "กำลังเตรียมเมนู"
- `Session` อยู่ใน `App` และตั้ง `document.documentElement.dataset.theme` เมื่อค่าสีเปลี่ยน
- `SettingsScreen({ db, theme })`: หัวข้อ "ตั้งค่า" และ `<fieldset className="themes">` ชื่อ "สีของแอป" เป็น radio 4 ตัว ใบเตย, เผือก, นมเย็น, ชาไทย ใส่ `data-theme` ที่ `<label>` เพื่อให้ `.swatch` แสดงสีของตัวเอง
- `RandomScreen` ใน Task นี้มีแค่หัวข้อ "วันนี้กินอะไรดี"
- `BottomSheet` ใช้ `<dialog className="sheet">` กับ `showModal()` และปิดผ่าน `dialog.close()` ทุกทาง (ปุ่ม, แตะพื้นหลัง, Escape) เพื่อให้เบราว์เซอร์คืนโฟกัส ห้ามเรียก `close()` ใน cleanup ของ effect เพราะ StrictMode จะปิดแผ่นทันทีที่เปิด
- `main.tsx` import เฉพาะ `latin` กับ `thai` ของ Mitr 500 และ Anuphan 500, 600, 700 เช่น `@fontsource/mitr/thai-500.css` คงข้อความเมื่อเปิดข้อมูลไม่ได้และ `storage.persist()` ไว้ตามเดิม

- [ ] **Step 5: ตรวจแล้ว commit**

Run: `npm test; npm run lint; npm run build`
Expected: ผ่านทั้งหมด

```bash
git add -A
git commit -m "feat: add app shell with four selectable themes"
```

---

### Task 4: สุ่ม ผลลัพธ์ ตัวกรอง และขอบเขต

**Files:**
- Create ใน `src/features/random/`: `FilterBar.tsx`, `ScopeSheet.tsx`, `MenuPickerSheet.tsx`, `ResultView.tsx`
- Modify: `src/features/random/RandomScreen.tsx`
- Test: `src/App.test.tsx`

**Interfaces:**
- Consumes: ทุกอย่างจาก Task 1–3
- Produces:
  - `FilterBar({ filters, onChange }: { filters: Filters; onChange: (filters: Filters) => void })`
  - `ScopeSheet({ scope, collections, pickedCount, onChange, onPickMenus, onClose })`
  - `MenuPickerSheet({ menus, pickedIds, onChange, onClose })` โดย `onChange: (ids: string[]) => void`
  - `ResultView({ session, snapshot, menu, result, hasOthers, onAccept, onReroll, onRestart })` โดย `onAccept: () => Promise<void>`

- [ ] **Step 1: เพิ่มเทสต์ก่อนเทสต์เลือกสี** พร้อม import `describe`, `within` และ `riceEgg` จาก `./assets/rice-egg.svg`

```tsx
// src/App.test.tsx
const noButton = (name: string | RegExp) => expect(screen.queryByRole("button", { name })).toBeNull();
const title = () => screen.getByRole("heading", { level: 1 }).textContent;

describe("สุ่มและขอใหม่", () => {
  test("แตะเดียวได้ผลพร้อมรายละเอียด ทั้งจากปุ่มและจากกระบอก", async () => {
    const kaprao = makeMenu({
      name: "ข้าวผัดกะเพรา", proteinOptions: ["crispy_pork", "chicken"], spiceOptions: [2, 3], addOns: [{ name: "ไข่ดาว", contains: ["egg"] }],
    });
    const user = await open({ menus: [kaprao] });
    for (const name of ["สุ่มให้เลย", "แตะกระบอกเซียมซีเพื่อสุ่ม"]) {
      await user.click(button(name));
      expect(title()).toBe("ข้าวผัดกะเพรา");
      expect(within(screen.getByRole("list", { name: "รายละเอียด" })).getAllByRole("listitem").map((item) => item.textContent))
        .toEqual(["หมูกรอบ", "เผ็ดกลาง", "ไข่ดาว"]);
      expect(document.querySelector(".food-art")?.getAttribute("src")).toBe(riceEgg);
      expect(document.activeElement?.textContent).toBe("ข้าวผัดกะเพรา");
      await user.click(button("เริ่มใหม่"));
    }
  });
  test.each([4, 5])("ขอใหม่ครบ 3 ครั้งแล้วปุ่มหายไป และไม่มีเมนูซ้ำ (มี %i เมนู)", async (count) => {
    const user = await open({ menus: named("ก", "ข", "ค", "ง", "จ").slice(0, count) });
    await user.click(button("สุ่มให้เลย"));
    const seen = [title()];
    for (const left of [3, 2, 1]) {
      await user.click(button(`ขอใหม่ (เหลือ ${left})`));
      seen.push(title());
    }
    expect(new Set(seen).size).toBe(4);
    noButton(/ขอใหม่/);
    expect(screen.queryByText("ไม่มีเมนูอื่นที่ตรงเงื่อนไขแล้ว")).toBeNull();
  });
  test("เมนูหมดก่อนครบ 3 ครั้ง คงผลเดิมและบอกว่าไม่มีตัวเลือกอื่น", async () => {
    const user = await open({ menus: named("ก", "ข") });
    await user.click(button("สุ่มให้เลย"));
    await user.click(button("ขอใหม่ (เหลือ 3)"));
    expect(title()).toBe("ข");
    noButton(/ขอใหม่/);
    expect(screen.getByText("ไม่มีเมนูอื่นที่ตรงเงื่อนไขแล้ว")).toBeTruthy();
  });
  test("สลับไปแท็บตั้งค่าแล้วกลับมา ผลยังอยู่", async () => {
    const user = await open({ menus: named("ก", "ข") });
    await user.click(button("สุ่มให้เลย"));
    await user.click(button("ตั้งค่า"));
    await user.click(button("สุ่ม"));
    expect(title()).toBe("ก");
    expect(button("ขอใหม่ (เหลือ 3)")).toBeTruthy();
  });
});

describe("เอาอันนี้", () => {
  test("กดรัวก็บันทึกครั้งเดียว แล้วเมนูนั้นพัก", async () => {
    const user = await open({ menus: named("ก", "ข") });
    await user.click(button("สุ่มให้เลย"));
    await user.dblClick(button("เอาอันนี้"));
    expect((await screen.findByRole("status")).textContent).toBe("บันทึกแล้ว เมนูนี้จะพัก 3 วัน");
    expect(await db.history.toArray()).toMatchObject([{ menuId: "id-ก", eatenAt: NOW, label: "ก" }]);
    noButton(/ขอใหม่|เอาอันนี้/);
    await user.click(button("เริ่มใหม่"));
    await screen.findByText("พักอยู่ 1");
    await user.click(button("สุ่มให้เลย"));
    expect(title()).toBe("ข");
  });
  test("ปิดช่วงพักไว้ ไม่บอกจำนวนวัน", async () => {
    const user = await open({ menus: named("ก"), settings: { restDays: 0 } });
    await user.click(button("สุ่มให้เลย"));
    await user.click(button("เอาอันนี้"));
    expect((await screen.findByRole("status")).textContent).toBe("บันทึกแล้ว");
  });
  test("บันทึกไม่ได้ บอกผู้ใช้และกดใหม่ได้", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const user = await open({ menus: named("ก") });
    await user.click(button("สุ่มให้เลย"));
    vi.spyOn(db.history, "add").mockRejectedValueOnce(new Error("เต็ม"));
    await user.click(button("เอาอันนี้"));
    expect((await screen.findByRole("alert")).textContent).toBe("บันทึกไม่สำเร็จ ลองกดอีกครั้ง");
    await user.click(button("เอาอันนี้"));
    await screen.findByRole("status");
    expect(await db.history.count()).toBe(1);
  });
  test("ทุกเมนูพักอยู่ ยังสุ่มได้และบอกว่าผ่อนช่วงพัก", async () => {
    const user = await open({ menus: named("ก"), history: [{ id: "h", menuId: "id-ก", eatenAt: NOW, label: "ก" }] });
    expect(screen.getByText("พักอยู่ทั้ง 1 เมนู")).toBeTruthy();
    await user.click(button("สุ่มให้เลย"));
    expect(screen.getByText("ทุกเมนูที่เหลือยังพักอยู่ จึงเลือกเมนูที่ไม่ได้กินนานที่สุดให้")).toBeTruthy();
  });
});

describe("ตัวกรองและขอบเขต", () => {
  const mixed = [
    makeMenu({ id: "rice", name: "ข้าว", category: "rice", proteinOptions: ["pork"], spiceOptions: [0], price: 1, sources: ["buy"] }),
    makeMenu({ id: "noodle", name: "เส้น", category: "noodle", proteinOptions: ["shrimp"], spiceOptions: [3], price: 3, sources: ["cook"] }),
  ];
  test.each([
    ["เนื้อสัตว์", "กุ้ง"], ["ความเผ็ด", "เผ็ดมาก"], ["งบ", "แพง"], ["ทำเอง/ซื้อ", "ทำเอง"],
  ])("กรอง%sเป็น%s", async (chip, option) => {
    const user = await open({ menus: mixed });
    expect(screen.getByText(/^สุ่มได้ 2 เมนู/)).toBeTruthy();
    await user.click(button(chip));
    await user.click(within(screen.getByRole("dialog", { name: chip })).getByRole("checkbox", { name: option }));
    await user.click(button("เสร็จ"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText(/^สุ่มได้ 1 เมนู/)).toBeTruthy();
    expect(button(`${chip} 1`)).toBeTruthy();
    await user.click(button("สุ่มให้เลย"));
    expect(title()).toBe("เส้น");
  });
  test("เลือกหลายค่าในกลุ่มเดียวเป็นหรือ และเอาออกทีละค่าได้", async () => {
    const user = await open({ menus: mixed });
    await user.click(button("ความเผ็ด"));
    await user.click(screen.getByRole("checkbox", { name: "ไม่เผ็ด" }));
    await user.click(screen.getByRole("checkbox", { name: "เผ็ดมาก" }));
    expect(screen.getByText(/^สุ่มได้ 2 เมนู/)).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: "ไม่เผ็ด" }));
    expect(screen.getByText(/^สุ่มได้ 1 เมนู/)).toBeTruthy();
  });
  test("กรองประเภท แล้วตัวกรองยังอยู่เมื่อเริ่มใหม่", async () => {
    const user = await open({ menus: mixed });
    await user.click(button("เส้น"));
    await user.click(button("สุ่มให้เลย"));
    expect(title()).toBe("เส้น");
    await user.click(button("เริ่มใหม่"));
    expect(button("เส้น").getAttribute("aria-pressed")).toBe("true");
    await user.click(button("เส้น"));
    expect(screen.getByText(/^สุ่มได้ 2 เมนู/)).toBeTruthy();
  });
  test("ไม่มีเมนูตรงตัวกรอง ล้างแล้วสุ่มได้", async () => {
    const user = await open({ menus: mixed });
    await user.click(button("แกง ต้ม"));
    expect(screen.getByRole("status").textContent).toBe("ไม่มีเมนูที่ตรงกับตัวกรอง");
    noButton("สุ่มให้เลย");
    await user.click(button("ล้างตัวกรอง"));
    expect(button("สุ่มให้เลย")).toBeTruthy();
  });
  test("สุ่มจากชุด", async () => {
    const user = await open({ menus: mixed, collections: [{ id: "c", name: "มื้อดึก", menuIds: ["noodle"] }] });
    await user.click(button("จากทุกเมนู"));
    await user.click(screen.getByRole("radio", { name: "ชุด มื้อดึก (1 เมนู)" }));
    await user.click(button("เสร็จ"));
    expect(button("จากชุด มื้อดึก")).toBeTruthy();
    await user.click(button("สุ่มให้เลย"));
    expect(title()).toBe("เส้น");
  });
  test("เลือกเอง ติ๊กหลายเมนูติดกันแล้วจำไว้ในเครื่อง เมนูที่ซ่อนไม่อยู่ในรายการ", async () => {
    const user = await open({ menus: [...mixed, makeMenu({ id: "hidden", name: "ซ่อนอยู่", hidden: true })] });
    await user.click(button("จากทุกเมนู"));
    await user.click(screen.getByRole("radio", { name: "เลือกเอง (0 เมนู)" }));
    await user.click(button("เสร็จ"));
    expect(screen.getByRole("status").textContent).toBe("ยังไม่มีเมนูให้สุ่ม");
    await user.click(button("เลือกเมนู"));
    expect(screen.queryByRole("checkbox", { name: "ซ่อนอยู่" })).toBeNull();
    await user.click(screen.getByRole("checkbox", { name: "ข้าว" }));
    await user.click(screen.getByRole("checkbox", { name: "เส้น" }));
    await user.click(screen.getByRole("checkbox", { name: "ข้าว" }));
    await user.click(button("เสร็จ"));
    await screen.findByText(/^สุ่มได้ 1 เมนู/);
    expect((await db.settings.get("settings"))?.pickedMenuIds).toEqual(["noodle"]);
  });
});
```

- [ ] **Step 2: รันให้เห็นว่าไม่ผ่าน**

Run: `npx vitest run src/App.test.tsx`
Expected: FAIL เพราะยังไม่มีปุ่ม "สุ่มให้เลย"

- [ ] **Step 3: ทำหน้าก่อนสุ่ม**

- เรียงจากบน: หัวข้อกับปุ่มขอบเขต (`จากทุกเมนู`, `จากที่เลือกเอง`, `จากชุด <ชื่อ>`), ประเภท 6 ปุ่มพร้อมภาพ (`ข้าว`, `เส้น`, `แกง ต้ม`, `ผัด ทอด`, `ยำ อีสาน`, `น้ำพริก`) ใช้ `aria-pressed`, ตัวกรอง 4 ปุ่ม, กระบอกที่เป็นปุ่มสุ่มด้วย, จำนวนเมนู, ปุ่ม "สุ่มให้เลย"
- ตัวกรองที่เลือกแล้วแสดงจำนวนต่อท้าย เช่น `งบ 1`
- จำนวนที่สุ่มได้คือ `matched.length - restingCount` แสดง `พักอยู่ n` ต่อท้ายเมื่อมี ถ้าพักหมดแสดง `พักอยู่ทั้ง n เมนู`
- เลือก "เลือกเอง" แล้วมีปุ่ม "เลือกเมนู" ในแผ่นเดิม รายการติ๊กแบ่งตามประเภทและบันทึกทุกครั้งที่ติ๊ก เก็บค่าที่ติ๊กใน state ของแผ่นด้วยเพื่อให้แตะเร็ว ๆ แล้วไม่หาย
- เมื่อ `emptyReason` เป็นค่าต่อไปนี้ ให้แทนกระบอกด้วยข้อความ (`role="status"`) และแทนปุ่มสุ่มด้วยปุ่มที่ช่วยแก้

| เหตุผล | ข้อความ | ปุ่ม |
| --- | --- | --- |
| `scope` | ยังไม่มีเมนูให้สุ่ม | "เลือกเมนู" ถ้าเป็นเลือกเอง ไม่เช่นนั้น "เปลี่ยนขอบเขต" |
| `exclusions` | ทุกเมนูมีสิ่งที่คุณไม่กิน | "เปลี่ยนขอบเขต" (Task 5 เพิ่ม "ดูเมนูที่ถูกตัด") |
| `filters` | ไม่มีเมนูที่ตรงกับตัวกรอง | "ล้างตัวกรอง" |

- [ ] **Step 4: ทำหน้าผลลัพธ์**

- เรียงจากบน: ภาพอาหาร, "เซียมซีบอกว่า", ชื่อเมนู (`h1`), รายละเอียดจาก `optionLabels`, ป้าย "ยังไม่ระบุส่วนผสม", คำเตือนใน `role="note"`, ข้อความจาก `customAllergyNote`, ข้อความคนแพ้เมื่อมีรายการระดับแพ้, ข้อความผ่อนช่วงพัก, ปุ่ม
- ใส่ `key={session.round.shownMenuIds.length}` ที่ `ResultView` เพื่อเริ่ม state ใหม่ทุกครั้งที่ผลเปลี่ยน และย้ายโฟกัสไปที่ชื่อเมนูให้โปรแกรมอ่านหน้าจออ่าน
- "ขอใหม่" แสดงเมื่อ `canReroll` และ `pool.fresh` ยังเหลือ ถ้ายังมีสิทธิ์แต่ไม่เหลือเมนู ให้แสดง "ไม่มีเมนูอื่นที่ตรงเงื่อนไขแล้ว"
- "เอาอันนี้" ปิดทุกปุ่มระหว่างบันทึก บันทึกสำเร็จจึงตั้ง `accepted`

- [ ] **Step 5: ตรวจแล้ว commit**

Run: `npm test; npm run lint; npm run build`
Expected: ผ่านทั้งหมด

```bash
git add src
git commit -m "feat: add random screen with filters, scopes and results"
```

---

### Task 5: เมนูที่ถูกตัด

**Files:**
- Create: `src/features/random/CutMenusSheet.tsx`
- Modify: `src/features/random/RandomScreen.tsx`
- Test: `src/App.test.tsx`

**Interfaces:**
- Consumes: `Pool.cut`, `reasonText`, `confirmSafe`, `undoConfirmedSafe`
- Produces: `CutMenusSheet({ cut, confirmed, customNames, onConfirm, onUndo, onClose })` โดย `onConfirm: (id: string, reasons: CutReason[]) => void` และ `onUndo: (id: string) => void`

- [ ] **Step 1: เพิ่มเทสต์ก่อนเทสต์เลือกสี** พร้อม import `allergy`, `dislike` และ `reason` จาก `testFixtures`

```tsx
// src/App.test.tsx
describe("สิ่งที่ไม่กิน", () => {
  const padThai = makeMenu({ id: "pad", name: "ผัดไทย", mayContain: ["peanut", "shrimp"] });
  const massaman = makeMenu({ id: "mas", name: "มัสมั่น", contains: ["peanut"] });

  test("เห็นเมนูที่ถูกตัดพร้อมเหตุผลทุกข้อ ยืนยันแล้วกลับมา และยกเลิกได้", async () => {
    const user = await open({ menus: [padThai, massaman], settings: { exclusions: [allergy("peanut"), allergy("shrimp")] } });
    expect(screen.getByRole("status").textContent).toBe("ทุกเมนูมีสิ่งที่คุณไม่กิน");
    expect(button("เปลี่ยนขอบเขต")).toBeTruthy();
    await user.click(button("ดูเมนูที่ถูกตัด"));
    const cut = within(screen.getByRole("list", { name: "ถูกตัดออก" })).getAllByRole("listitem").map((item) => item.textContent);
    expect(cut[0]).toContain("บางร้านใส่ถั่วลิสง (แพ้), บางร้านใส่กุ้ง (แพ้)");
    expect(cut[1]).toContain("มีถั่วลิสง (แพ้)");
    await user.click(button("ฉันกินมัสมั่นได้"));
    await user.click(await screen.findByRole("button", { name: "ยกเลิกการยืนยันมัสมั่น" }));
    await waitFor(() => noButton("ยกเลิกการยืนยันมัสมั่น"));
    await user.click(await screen.findByRole("button", { name: "ฉันกินมัสมั่นได้" }));
    await screen.findByRole("button", { name: "ยกเลิกการยืนยันมัสมั่น" });
    await user.click(button("เสร็จ"));
    expect(button("ตัดออก 1 เมนู")).toBeTruthy();
    await user.click(button("สุ่มให้เลย"));
    expect(title()).toBe("มัสมั่น");
    expect(screen.getByRole("note").textContent).toBe("คุณยืนยันว่ากินได้: ถั่วลิสง");
    expect(screen.getByText("แท็กส่วนผสมอิงสูตรทั่วไป ถ้าแพ้อาหารให้ถามร้านทุกครั้ง")).toBeTruthy();
  });
  test("เตือนให้ถามร้านครบทุกสิ่ง และไม่ขึ้นข้อความคนแพ้เมื่อแค่ไม่ชอบ", async () => {
    const user = await open({ menus: [padThai], settings: { exclusions: [dislike("peanut"), dislike("shrimp")] } });
    noButton(/ตัดออก|ยืนยันไว้/);
    await user.click(button("สุ่มให้เลย"));
    expect(screen.getByRole("note").textContent).toBe("ถามร้านก่อนสั่ง: มีถั่วลิสงหรือกุ้งไหม ขอไม่ใส่ได้หรือเปล่า");
    expect(screen.queryByText(/ถ้าแพ้อาหารให้ถามร้านทุกครั้ง/)).toBeNull();
  });
  test("ไม่มีเมนูถูกตัดแต่มีที่ยืนยันไว้ ยังเปิดไปยกเลิกได้", async () => {
    const user = await open({
      menus: [{ ...massaman, confirmedSafe: [reason("peanut")] }], settings: { exclusions: [allergy("peanut")] },
    });
    await user.click(button("ยืนยันไว้ 1 เมนู"));
    expect(screen.getByText("ไม่มีเมนูที่ถูกตัดออก")).toBeTruthy();
    expect(button("ยกเลิกการยืนยันมัสมั่น")).toBeTruthy();
  });
  test("ยังไม่ระบุส่วนผสม และแพ้สิ่งที่พิมพ์เอง บอกไว้ในผล", async () => {
    const custom = { ...allergy("peanut"), target: { kind: "custom" as const, customId: "k" } };
    const user = await open({
      menus: [makeMenu({ name: "เมนูใหม่", ingredientsKnown: false, confirmedSafe: [reason("unverified:custom:k")] })],
      customIngredients: [{ id: "k", name: "ผักชี" }], settings: { exclusions: [custom] },
    });
    await user.click(button("สุ่มให้เลย"));
    expect(screen.getByText("ยังไม่ระบุส่วนผสม")).toBeTruthy();
    expect(screen.getByRole("note").textContent).toBe("ยังไม่ระบุส่วนผสม อาจมีผักชี แต่คุณยืนยันว่ากินได้");
    expect(screen.getByText("แอปยังไม่รู้ว่าเมนูไหนมีผักชี จะตัดเฉพาะเมนูที่คุณติดแท็กเอง")).toBeTruthy();
  });
});
```

- [ ] **Step 2: รันให้เห็นว่าไม่ผ่าน**

Run: `npx vitest run src/App.test.tsx`
Expected: FAIL เพราะยังไม่มีปุ่ม "ดูเมนูที่ถูกตัด"

- [ ] **Step 3: เขียน `CutMenusSheet` และต่อเข้าหน้าสุ่ม**

- ปุ่มในหน้าสุ่มแสดง `ตัดออก n เมนู` หรือ `ยืนยันไว้ n เมนู` เมื่อไม่มีเมนูถูกตัดแต่มีที่ยืนยันไว้ และซ่อนเมื่อไม่มีทั้งสองอย่าง เมนูที่ซ่อนไม่นับ
- หนึ่งแถวมีชื่อเมนู เหตุผลทุกข้อคั่นด้วย `, ` และปุ่ม "ฉันกินเมนูนี้ได้" ส่ง `reasons` ชุดที่แสดงอยู่ให้ `onConfirm`
- ปุ่มที่ข้อความซ้ำกันทุกแถวต้องมี `aria-label` ที่มีชื่อเมนูตามเทสต์
- เพิ่มปุ่ม "ดูเมนูที่ถูกตัด" ในกรณี `exclusions`

- [ ] **Step 4: ตรวจแล้ว commit**

Run: `npm test; npm run lint; npm run build`
Expected: ผ่านทั้งหมด 195 ข้อ

```bash
git add src
git commit -m "feat: show cut menus and let the user confirm them"
```

---

### Task 6: ตรวจในเบราว์เซอร์จริงและปิดเฟส

**Files:**
- Modify: `docs/thai-menu-randomizer-plan.md`, แผนนี้

- [ ] **Step 1: เปิด `npm run build` แล้ว `npx vite preview` ใน Chrome** ตรวจทีละข้อ
  - จอ 360 × 640 และ 390 × 844: ไม่มีอะไรล้นด้านข้าง เห็นปุ่มสุ่มโดยไม่ต้องเลื่อน และทุกปุ่มไม่เล็กกว่า 44 × 44 px
  - สีทั้ง 4 แบบ ทั้งธีมสว่างและมืด และสีที่เลือกยังอยู่หลังรีเฟรช
  - แผ่นตัวกรองปิดได้ด้วยปุ่ม พื้นหลัง และ Escape
  - Network ไม่มีคำขอไปเว็บอื่น และ Console ไม่มี error
- [ ] **Step 2: ติ๊กรายการเฟส 3 ในแผนหลักเฉพาะข้อที่ตรวจแล้วจริง** และเปลี่ยนสถานะของแผนนี้เป็นเสร็จ
- [ ] **Step 3: commit** ห้าม push ให้ผู้ตรวจ push หลังตรวจผ่าน

```bash
git add docs
git commit -m "docs: mark phase 3 complete"
```
