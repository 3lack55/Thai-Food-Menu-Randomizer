# เฟส 4: เมนู ชุด และตั้งค่า Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**สถานะ:** เจ้าของอนุมัติแล้ว ทำเสร็จแล้ว

**Goal:** ผู้ใช้ตั้งสิ่งที่แพ้หรือไม่ชอบ จัดการเมนูและชุด ดูและลบประวัติ และสำรองข้อมูลได้เองจากหน้าจอ

**Architecture:** หน้าย่อยทุกหน้าเป็น `BottomSheet` ซึ่งใช้ `<dialog>` ปุ่มย้อนกลับของ Android จึงปิดแผ่นแทนการปิดแอป การเขียนฐานข้อมูลอยู่ใน `src/data/` และทำใน transaction เดียว ส่วนหน้าจอเรียกผ่าน `useSave()` ที่เดียว การบันทึกที่ล้มจึงแจ้งผู้ใช้ทุกจุด

**Tech Stack:** ของเดิมทั้งหมด ไม่เพิ่ม dependency

**Spec:** [docs/thai-menu-randomizer-plan.md](../../thai-menu-randomizer-plan.md) หัวข้อ "กติกาการสุ่ม", "หน้าจอและพฤติกรรม" และ "เฟส 4"

**แบบหน้าจอ:** [docs/design/manage-screens/screens.png](../../design/manage-screens/screens.png) ถ่ายจากตัวทดลองที่ผ่านเทสต์ทุกข้อในแผนนี้

**ไฟล์ที่เตรียมไว้:** `phase-4-files/` (ย้ายเข้า `src/` แล้วตอนลงมือทำ) มีเทสต์และ CSS ที่ใช้ได้เลย โครงโฟลเดอร์ตรงกับ `src/` แต่ละ task บอกว่าให้ย้ายไฟล์ไหน ไฟล์ที่มีอยู่แล้วใน `src/` ให้แทนที่ทั้งไฟล์

## สิ่งที่จะได้

- **เปิดครั้งแรก:** ถามว่าแพ้หรือไม่ชอบอะไร เลือกหรือข้ามก็ได้ ถามครั้งเดียว
- **แท็บเมนู:** ค้นหา กรองประเภท กดหัวใจ เพิ่ม แก้ไข ซ่อน และลบเมนูที่เพิ่มเอง
- **แท็บชุด:** สร้าง แก้ชื่อ ติ๊กเมนู ลบ และปุ่ม "สุ่มจากชุดนี้" ซึ่งพาไปหน้าสุ่มพร้อมเลือกชุดให้ แล้วผู้ใช้แตะสุ่มเอง
- **แท็บตั้งค่า:** ไม่กินสิ่งนี้ จำนวนวันพัก (0 ถึง 30) ประวัติ สี และสำรองข้อมูล

## เรื่องที่ตัดสินใจไว้ในแผนนี้

1. **เปิดปิดการเขย่า** และ **คำแนะนำให้ติดตั้งบน iPhone** ย้ายไปเฟส 5 เพราะเฟสนี้ยังเขย่าและติดตั้งไม่ได้
2. **พิมพ์สิ่งที่มีในรายการแล้ว** เช่น กุ้ง แอปไม่ให้เพิ่มซ้ำ และชี้ให้เลือกจากรายการ เพราะสิ่งที่พิมพ์เองตัดเมนูให้อัตโนมัติไม่ได้ ถ้าแค่ใกล้เคียง เช่น กุ้งแห้ง ให้บอกแต่ยังเพิ่มได้
3. **เพิ่มหรือเปลี่ยนชื่อของเพิ่มในเมนู** ติ๊ก "ระบุส่วนผสมครบแล้ว" จะหลุดให้ยืนยันใหม่ ไม่เช่นนั้นคนแพ้อาจสุ่มได้ของเพิ่มที่แอปยังไม่รู้ว่ามีอะไร
4. **แก้เมนูที่กำลังแสดงผลอยู่** ผลเดิมหายไป คำเตือนเก่าจึงไม่ค้าง ส่วนการกดหัวใจไม่ล้างผล
5. **ลบมื้อที่เพิ่งกด "เอาอันนี้"** ผลเดิมกลับไปให้เลือกใหม่ได้
6. **ปิดฟอร์มที่แก้ค้างไว้** ถามก่อนทุกทาง รวมปุ่มย้อนกลับ

## Global Constraints

- ข้อความบนหน้าจอเป็นภาษาไทย ชื่อตัวแปรและไฟล์เป็นภาษาอังกฤษ
- ห้ามเพิ่มฟีเจอร์นอกรายการ และห้ามเพิ่ม dependency
- แอปห้ามผ่อนรายการ "ไม่กินสิ่งนี้" เอง มีแต่ผู้ใช้ที่ยืนยันรายเมนูได้
- ห้ามเดาค่าแทนผู้ใช้ ช่องที่ไม่กรอกเก็บเป็น "ยังไม่ระบุ"
- ห้ามส่งข้อมูลออกนอกเครื่อง แอปต้องไม่เรียกเว็บอื่นเลย
- `src/domain/` ห้ามใช้ `Math.random`, `Date.now` หรือ import จาก `src/data/`
- รองรับจอกว้าง 360 px, ปุ่มอย่างน้อย 44 × 44 px และทั้งธีมสว่างและมืด
- ห้ามเขียนว่าเจ้าของแพ้หรือไม่กินอะไรลงในโค้ด เทสต์ เอกสาร หรือข้อความ commit
- ห้ามใส่ `Co-Authored-By` และห้ามนำแอปขึ้น GitHub Pages
- ห้ามแก้เทสต์ให้ตรงกับโค้ด ถ้าคิดว่าเทสต์ผิดให้รายงาน

## Review Focus

1. กู้คืนแล้วล้มกลางทาง: ข้อมูลเดิมต้องอยู่ครบ (Task 1 `backup.test.ts`)
2. แตะแพ้หลายรายการติดกันเร็ว ๆ: ต้องบันทึกครบทุกรายการ (Task 1 `exclusions.test.ts`)
3. แก้แท็กเมนูที่กำลังแสดงผล: ต้องกด "เอาอันนี้" กับคำเตือนเก่าไม่ได้ (Task 1 `session.test.ts`, Task 3 `menus.test.tsx`)
4. บันทึกลงเครื่องไม่ได้ขณะเปิดฟอร์ม: ต้องแจ้งในแผ่นนั้น และสิ่งที่พิมพ์ต้องไม่หาย (Task 3)
5. กดปุ่มย้อนกลับขณะแก้ค้าง: ต้องถามก่อนทิ้ง (Task 3)

---

### Task 1: กติกาและชั้นข้อมูล

**Files:**
- Create: `src/domain/exclusionList.ts`, `src/domain/search.ts`, `src/data/exclusions.ts`, `src/data/collections.ts`, `src/data/backup.ts`
- Move: `src/features/random/toggled.ts` ไป `src/domain/toggled.ts` แล้วแก้ import
- Modify: `src/domain/types.ts`, `src/domain/label.ts`, `src/domain/exclusions.ts`, `src/data/menus.ts`, `src/data/snapshot.ts`, `src/data/schemas.ts`, `src/features/random/session.ts`, `RandomScreen.tsx`, `ResultView.tsx`
- Test: ย้ายจาก `phase-4-files/`: `domain/exclusionList.test.ts`, `domain/search.test.ts`, `data/exclusions.test.ts`, `data/backup.test.ts`, `data/menus.test.ts`, `data/snapshot.test.ts`, `features/random/session.test.ts`

**Interfaces (Produces):**

```ts
// domain/types.ts
export const MAX_REST_DAYS = 30;
// domain/label.ts ข้าว, เส้น, แกง ต้ม, ผัด ทอด, ยำ อีสาน, น้ำพริก ย้ายมาจาก CATEGORY_BUTTONS ในหน้าสุ่ม
export const CATEGORY_SHORT_LABELS: Record<Category, string>;
// domain/exclusions.ts เพิ่ม export ให้ฟังก์ชันเดิม
export function seasoningsMadeFrom(ingredient: Ingredient): Seasoning[];

// domain/exclusionList.ts
export type ExclusionTarget = Exclusion["target"];
export const SHELLFISH: Ingredient[]; // กุ้ง ปู หอย ปลาหมึก
export function findExclusion(exclusions: Exclusion[], target: ExclusionTarget): Exclusion | undefined;
export function setLevel(exclusions: Exclusion[], targets: ExclusionTarget[], level: ExclusionLevel | null): Exclusion[];
export function updateExclusion(exclusions: Exclusion[], target: ExclusionTarget,
  changes: Partial<Pick<Exclusion, "allowedSeasonings" | "onMayContain">>): Exclusion[];

// domain/search.ts
export function searchKey(text: string): string;
export function similarIngredients(name: string): { exact: Ingredient | null; similar: Ingredient[] };

// data/exclusions.ts
export function updateExclusions(db: AppDatabase, change: (exclusions: Exclusion[]) => Exclusion[]): Promise<void>;
export function addCustomExclusion(db: AppDatabase, name: string, level: ExclusionLevel): Promise<void>;
export function deleteCustomIngredient(db: AppDatabase, id: string): Promise<void>;

// data/collections.ts ไม่มี id คือสร้างใหม่
export function saveCollection(db: AppDatabase, collection: Omit<Collection, "id"> & { id?: string }): Promise<void>;
export function deleteCollection(db: AppDatabase, id: string): Promise<void>;

// data/menus.ts
export type MenuDraft = Pick<MenuItem, SeedField | "customContains" | "ingredientsKnown" | "hidden">;
export function addMenu(db: AppDatabase, draft: MenuDraft): Promise<void>;
export function deleteMenu(db: AppDatabase, id: string): Promise<void>;

// data/snapshot.ts
export function recordMeal(db: AppDatabase, meal: Omit<HistoryEntry, "id">): Promise<string>; // คืน id
export function deleteMeal(db: AppDatabase, id: string): Promise<void>;

// data/backup.ts
export type BackupData = { menus: MenuItem[]; collections: Collection[]; history: HistoryEntry[];
  customIngredients: CustomIngredient[]; settings: Settings };
export type BackupProblem = "invalid" | "newer";
export function createBackup(db: AppDatabase): Promise<string>;
export function readBackup(text: string): BackupData | BackupProblem;
export function restoreBackup(db: AppDatabase, data: BackupData): Promise<void>;
// data/schemas.ts
export const backupDataSchema: z.ZodType<BackupData>;

// features/random/session.ts แทน accepted: boolean
type Session = { /* ช่องเดิม */ mealId: string | null };
export function forgetMeal(session: Session, mealId: string): Session;
```

- [x] **Step 1: ย้ายเทสต์เข้า `src/` แล้วรันให้เห็นว่าไม่ผ่าน**

Run: `npx vitest run --project logic`
Expected: FAIL เพราะยังไม่มีไฟล์ใหม่

- [x] **Step 2: เขียนกติกาใน `src/domain/`**

- `setLevel` คงรายการที่เป็นระดับนั้นอยู่แล้วไว้ทั้งตัว ส่วนรายการที่เปลี่ยนระดับเริ่มที่ `allowedSeasonings: []` และ `onMayContain: "cut"` เสมอ
- `searchKey` ใช้ `normalize("NFKC")` เพื่อให้ `ำ` ที่พิมพ์คนละแบบเทียบกันได้ แล้วตัดช่องว่างและตัวพิมพ์

- [x] **Step 3: เขียน `src/data/`**

- ทุกฟังก์ชันที่อ่านแล้วเขียนต้องอยู่ใน transaction เดียว
- `deleteMenu` เอา id ออกจากทุกชุดและ `pickedMenuIds` ไม่แตะประวัติ และ throw เมื่อเป็นเมนูตั้งต้น
- `deleteCustomIngredient` เอารายการไม่กินและแท็กในทุกเมนูออกด้วย
- `loadSnapshot` เรียง `customNames` ตามชื่อ
- ไฟล์สำรองคือ `{ app: DATABASE_NAME, formatVersion: 1, data }` ตรวจ `app` กับ `formatVersion` ก่อนตรวจ `data` ไฟล์จากรุ่นใหม่กว่าจึงได้ `"newer"` แม้โครงข้อมูลต่างไป
- ก่อนเขียนไฟล์ ให้รวม `DEFAULT_SETTINGS` กับที่บันทึกไว้ และไม่ใส่ช่อง `key`
- `backupDataSchema` เป็น `strictObject` ทุกชั้น, id ในตารางห้ามซ้ำ, `restDays` อยู่ใน 0 ถึง `MAX_REST_DAYS` และรายการไม่กินแบบพิมพ์เองต้องชี้ไปของที่มีในไฟล์
- `restoreBackup` ล้างทุกตาราง ใส่ข้อมูล แล้วเรียก `prepareDatabase(db)` ใน transaction เดียว ยังมีแค่รูปแบบที่ 1 จึงไม่ต้องเขียนตัวแปลงรุ่นเก่า

- [x] **Step 4: แก้ `session.ts`**

- `conditions` รวมตัวเมนูในผลด้วย โดยถือว่า `favorite` เป็น `false` เสมอ `activeSession` จึงเหลือแค่เทียบ `conditions`
- `spinSession` ต้องคิด `conditions` จาก session ที่มีผลใหม่แล้ว
- `RandomScreen` เก็บ id จาก `recordMeal` ลง `mealId` ส่วน `ResultView` ถือว่าเลือกแล้วเมื่อ `mealId` ไม่เป็น null

- [x] **Step 5: ตรวจแล้ว commit**

Run: `npm test; npm run lint; npm run typecheck`
Expected: ผ่านทั้งหมด 238 ข้อ

```bash
git add -A src docs/superpowers/plans/phase-4-files
git commit -m "feat: add data rules for menus, exclusions, sets and backups"
```

---

### Task 2: ไม่กินสิ่งนี้ หน้าถามครั้งแรก วันพัก และประวัติ

**Files:**
- Create: `src/components/save.tsx`, `ConfirmSheet.tsx`; `src/features/exclusions/ExclusionEditor.tsx`, `ExclusionsSheet.tsx`, `WelcomeScreen.tsx`; `src/features/settings/HistorySheet.tsx`
- Modify: `src/components/BottomSheet.tsx`, `src/App.tsx`, `src/main.tsx` (import `styles/manage.css` ต่อจาก `app.css`), `src/features/settings/SettingsScreen.tsx`, `RandomScreen.tsx`, `ResultView.tsx`, `src/styles/app.css` (ลบกฎ `.settings`)
- Move จาก `phase-4-files/`: `styles/manage.css`, `test/openApp.tsx`
- Test: `App.test.tsx`, `features/exclusions/exclusions.test.tsx`, `features/settings/settings.test.tsx`

**Interfaces:**

```ts
// components/save.tsx
export function SaveProvider(props: { children: ReactNode }): ReactNode;
export function useSave(): (task: () => Promise<unknown>) => Promise<boolean>; // false = ล้ม และแจ้งผู้ใช้แล้ว
export function SaveNotice(): ReactNode; // role="alert" "บันทึกไม่สำเร็จ ลองกดอีกครั้ง"

// components/BottomSheet.tsx เพิ่ม
ref?: RefObject<HTMLDialogElement | null>; footer?: ReactNode; canDismiss?: () => boolean;

// components/ConfirmSheet.tsx
{ title: string; text: string; confirmLabel: string; onConfirm: () => void; onClose: () => void }

// features/exclusions
ExclusionEditor: { db: AppDatabase; exclusions: Exclusion[]; customNames: CustomNames }
ExclusionsSheet: { db: AppDatabase; snapshot: Snapshot; onClose: () => void }
WelcomeScreen: { db: AppDatabase; snapshot: Snapshot }

// features/settings
HistorySheet: { db: AppDatabase; history: HistoryEntry[]; onDeleted: (mealId: string) => void; onClose: () => void }
SettingsScreen: { db: AppDatabase; snapshot: Snapshot; onMealDeleted: (mealId: string) => void }
```

- [x] **Step 1: ย้ายไฟล์เทสต์และ CSS เข้า `src/` แล้วรันให้เห็นว่าไม่ผ่าน**

Run: `npx vitest run --project screens`
Expected: FAIL เพราะยังไม่มีหน้าถามครั้งแรกและหน้าไม่กินสิ่งนี้

- [x] **Step 2: เขียนส่วนที่ใช้ร่วมกัน**

- React ส่งเหตุการณ์ `close` และ `cancel` ของแผ่นที่ซ้อนอยู่ขึ้นไปถึงแผ่นแม่ `BottomSheet` จึงต้องตรวจ `event.target === event.currentTarget` ไม่เช่นนั้นปิดกล่องยืนยันแล้วฟอร์มหายไปด้วย
- `canDismiss` คืน false แล้วพื้นหลัง Escape และปุ่มย้อนกลับต้องไม่ปิดแผ่น
- วาง `SaveNotice` เหนือแถบแท็บ ใน `BottomSheet` ทุกแผ่น และในหน้าถามครั้งแรก เพราะแผ่นบังหน้าหลัก
- `ConfirmSheet` เริ่มโฟกัสที่ปุ่ม "ยกเลิก"
- การบันทึกทุกจุดในหน้าจอ รวมของเฟส 3 เปลี่ยนมาใช้ `useSave()` ห้ามเหลือ `.catch(console.error)`

- [x] **Step 3: เขียน `ExclusionEditor`**

- เรียงเป็นส่วนผสมหลัก กลุ่ม "กุ้ง ปู หอย ปลาหมึก" ที่มีแถว "ทั้งกลุ่ม" เครื่องปรุง และ "อย่างอื่น"
- หนึ่งแถวมีปุ่ม "แพ้" กับ "ไม่ชอบ" แตะซ้ำคือเอาออก แต่ละแถวเป็น `role="group"` ที่ชื่อตรงกับรายการ
- เมื่อเป็นแพ้ แสดงช่องติ๊กเครื่องปรุงที่จะถูกตัด และตัวเลือกสองข้อของเมนูที่บางร้านใส่ เลือก "ให้สุ่มเจอ พร้อมคำเตือน" แล้วจึงแสดงเรื่องปนเปื้อน
- ข้อความทั้งหมดดูจากเทสต์และภาพ

- [x] **Step 4: ต่อเข้าแอป**

- `onboarded` เป็น false แสดงเฉพาะ `WelcomeScreen` ปุ่มเป็น "ข้ามไปก่อน" เมื่อยังไม่เลือก และ "เริ่มใช้แอป" เมื่อเลือกแล้ว
- หน้าสุ่มกรณีทุกเมนูถูกตัด เพิ่มปุ่ม "แก้สิ่งที่ไม่กิน" เปิด `ExclusionsSheet` ปิดแล้วคืนโฟกัสให้ปุ่มขอบเขต
- ลบประวัติแล้ว `App` เรียก `forgetMeal`
- `<main>` ใช้ `key={tab}` เพื่อให้แต่ละแท็บเริ่มที่ด้านบน

- [x] **Step 5: ตรวจแล้ว commit**

Run: `npm test; npm run lint; npm run build`
Expected: ผ่านทั้งหมด 250 ข้อ

```bash
git add -A src docs/superpowers/plans/phase-4-files
git commit -m "feat: let the user manage exclusions, rest days and history"
```

---

### Task 3: แท็บเมนู

**Files:**
- Create: `src/components/ChipGroup.tsx`, `FormSheet.tsx`; `src/features/menus/menuForm.ts`, `MenuFormSheet.tsx`, `MenusScreen.tsx`
- Modify: `src/components/icons.tsx` (`MenusIcon`, `HeartIcon`), `src/App.tsx`, `RandomScreen.tsx`
- Test: `features/menus/menuForm.test.ts`, `features/menus/menus.test.tsx`

**Interfaces:**

```ts
// components/ChipGroup.tsx role="group" ชื่อตาม label และปุ่มใช้ aria-pressed
<T extends string | number>{ label: string; options: (readonly [T, string])[]; selected: T[]; onToggle: (value: T) => void }

// components/FormSheet.tsx
{ title: string; changed: boolean; problem: string | null; onSave: () => Promise<unknown>;
  remove?: { label: string; title: string; text: string; run: () => Promise<unknown> };
  onClose: () => void; children: ReactNode }

// features/menus/menuForm.ts
export type FormValues = Omit<MenuDraft, "category"> & { category: Category | null };
export function formValues(menu: MenuItem | null): FormValues;
export function toDraft(values: FormValues): MenuDraft | null; // null = ขาดชื่อหรือประเภท
export function toggleIngredient(values: FormValues, group: "contains" | "mayContain", ingredient: Ingredient): FormValues;
export function setAddOns(values: FormValues, addOns: AddOn[]): FormValues;
export function sameNameMenu(menus: MenuItem[], name: string, ownId: string | undefined): MenuItem | undefined;

MenuFormSheet: { db: AppDatabase; snapshot: Snapshot; menu: MenuItem | null; onClose: () => void } // null = เพิ่มใหม่
MenusScreen: { db: AppDatabase; snapshot: Snapshot }
RandomScreen: เพิ่ม onManage: (tab: "menus" | "collections") => void
```

- [x] **Step 1: ย้ายเทสต์เข้า `src/` แล้วรันให้เห็นว่าไม่ผ่าน**

Run: `npx vitest run src/features/menus`
Expected: FAIL เพราะยังไม่มี `menuForm` และแท็บเมนู

- [x] **Step 2: เขียน `menuForm.ts` และ `FormSheet`**

- `problem` แสดงหลังกดบันทึกครั้งแรกเท่านั้น และหายเองเมื่อกรอกครบ
- บันทึกหรือลบสำเร็จแล้วจึงปิดแผ่น ล้มแล้วแผ่นและค่าที่พิมพ์ยังอยู่ ระหว่างบันทึกปุ่มกดไม่ได้

- [x] **Step 3: เขียนหน้าเมนูและฟอร์ม**

- ช่องบังคับมีแค่ชื่อกับประเภท ที่เหลืออยู่ใน `<details>` "รายละเอียดเพิ่มเติม" ซึ่งเปิดไว้เมื่อแก้เมนูเดิม
- งบเลือกได้ค่าเดียว แตะซ้ำคือยังไม่ระบุ ชื่อเมนูยาวไม่เกิน 60 ตัวอักษร ของเพิ่มไม่เกิน 40
- ชื่อซ้ำแค่เตือน ปุ่มลบมีเฉพาะเมนูที่เพิ่มเอง
- เมนูที่ซ่อนแยกไว้ท้ายรายการใต้หัวข้อ "ซ่อนไว้"
- หน้าสุ่มกรณีไม่มีเมนูเลยในขอบเขตทุกเมนู ใช้ปุ่ม "ไปที่เมนู"

- [x] **Step 4: ตรวจแล้ว commit**

Run: `npm test; npm run lint; npm run build`
Expected: ผ่านทั้งหมด 269 ข้อ

```bash
git add -A src docs/superpowers/plans/phase-4-files
git commit -m "feat: add menu tab with search, editing and hiding"
```

---

### Task 4: แท็บชุด

**Files:**
- Create: `src/components/MenuChecklist.tsx` (แยกจาก `MenuPickerSheet` แล้วใช้ร่วมกัน), `src/features/collections/CollectionFormSheet.tsx`, `CollectionsScreen.tsx`
- Modify: `src/components/icons.tsx` (`CollectionsIcon`), `src/App.tsx`, `RandomScreen.tsx`, `MenuPickerSheet.tsx`
- Test: `features/collections/collections.test.tsx`

**Interfaces:**

```ts
MenuChecklist: { menus: MenuItem[]; selected: string[]; onToggle: (id: string) => void }
CollectionFormSheet: { db: AppDatabase; menus: MenuItem[]; collection: Collection | null; onClose: () => void }
CollectionsScreen: { db: AppDatabase; snapshot: Snapshot; onRandomFrom: (collectionId: string) => void }
```

- [x] **Step 1: ย้ายเทสต์เข้า `src/` แล้วรันให้เห็นว่าไม่ผ่าน**

Run: `npx vitest run src/features/collections`
Expected: FAIL เพราะยังไม่มีแท็บชุด

- [x] **Step 2: เขียนหน้าชุดและต่อเข้าแอป**

- จำนวนเมนูในชุดไม่นับเมนูที่ซ่อน แต่บันทึกแล้วเมนูที่ซ่อนต้องยังอยู่ในชุด
- `onRandomFrom` ตั้งขอบเขตด้วย `setScope` แล้วเปิดแท็บสุ่ม
- หน้าสุ่มกรณีชุดว่าง ใช้ปุ่ม "ไปที่ชุดเมนู" คู่กับ "เปลี่ยนขอบเขต"

- [x] **Step 3: ตรวจแล้ว commit**

Run: `npm test; npm run lint; npm run build`
Expected: ผ่านทั้งหมด 275 ข้อ

```bash
git add -A src docs/superpowers/plans/phase-4-files
git commit -m "feat: add menu sets"
```

---

### Task 5: สำรองและกู้คืน

**Files:**
- Create: `src/features/settings/BackupSection.tsx`, `src/features/settings/downloadText.ts`
- Modify: `src/features/settings/SettingsScreen.tsx`, `src/App.tsx`
- Test: `features/settings/backup.test.tsx`

**Interfaces:**

```ts
export function downloadText(name: string, text: string): void; // ลิงก์ download จาก Blob
BackupSection: { db: AppDatabase; now: () => number; onRestored: () => void }
SettingsScreen: เพิ่ม now: () => number; onRestored: () => void
```

- [x] **Step 1: ย้ายเทสต์เข้า `src/` แล้วรันให้เห็นว่าไม่ผ่าน**

Run: `npx vitest run src/features/settings/backup.test.tsx`
Expected: FAIL เพราะยังไม่มีปุ่มบันทึกไฟล์สำรอง

- [x] **Step 2: เขียน `BackupSection`**

- ชื่อไฟล์เป็นวันที่ของเครื่อง `thai-menu-backup-YYYY-MM-DD.json`
- ล้างค่าของช่องเลือกไฟล์ทุกครั้ง เพื่อให้เลือกไฟล์เดิมซ้ำได้
- อย่าลบ URL ของ Blob ทันทีหลัง `click()` ให้หน่วง 60 วินาที
- กู้คืนสำเร็จแล้ว `App` เริ่ม session ใหม่

- [x] **Step 3: ตรวจแล้ว commit**

Run: `npm test; npm run lint; npm run build`
Expected: ผ่านทั้งหมด 279 ข้อ และ `phase-4-files/` ไม่เหลือไฟล์

```bash
git add -A src docs/superpowers/plans/phase-4-files
git commit -m "feat: back up and restore data as a file"
```

---

### Task 6: ตรวจในเบราว์เซอร์จริงและปิดเฟส

**Files:**
- Modify: `docs/thai-menu-randomizer-plan.md`, แผนนี้

- [x] **Step 1: เปิด `npm run build` แล้ว `npx vite preview` ใน Chrome** ตรวจทีละข้อ
  - จอ 360 × 640 และ 390 × 844: ไม่มีอะไรล้นด้านข้างในทุกหน้าและทุกแผ่น และทุกปุ่มไม่เล็กกว่า 44 × 44 px
  - หน้าตาตรงกับ `screens.png` ทั้งธีมสว่างและมืด
  - แก้ฟอร์มค้างไว้แล้วกด Escape: ถามก่อนทิ้ง กดยกเลิกแล้วฟอร์มยังอยู่
  - บันทึกไฟล์สำรองจริง ล้างข้อมูลในฐานข้อมูล แล้วกู้คืนจากไฟล์นั้นได้ครบ
  - ฐานข้อมูลที่สร้างจากเฟส 3 เปิดต่อได้ เจอหน้าถามครั้งแรกหนึ่งครั้ง และประวัติเดิมยังอยู่
  - Network ไม่มีคำขอไปเว็บอื่น และ Console ไม่มี error
- [x] **Step 2: ติ๊กรายการเฟส 4 ในแผนหลักเฉพาะข้อที่ตรวจแล้วจริง** และเปลี่ยนสถานะของแผนนี้เป็นเสร็จ
- [x] **Step 3: commit** ห้าม push ให้ผู้ตรวจ push หลังตรวจผ่าน

```bash
git add docs
git commit -m "docs: mark phase 4 complete"
```
