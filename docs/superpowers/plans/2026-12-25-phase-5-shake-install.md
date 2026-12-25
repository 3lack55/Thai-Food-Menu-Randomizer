# เฟส 5: เซียมซี เขย่า และติดตั้ง Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**สถานะ:** เสร็จแล้ว เจ้าของให้ปิดเฟสเมื่อ 2026-12-25 การเขย่าแบบเต็มจอและปุ่มติดตั้งที่เพิ่มหลังจากนี้อยู่ในแผนหลัก

**เปลี่ยนโฮสต์ (2026-12-25):** เจ้าของให้ย้ายไป Cloudflare Pages ส่วนที่พูดถึง GitHub Pages, GitHub Actions และ `base` ในแผนนี้จึงไม่ใช้แล้ว ให้ยึดหัวข้อ "Cloudflare Pages" ในแผนหลัก

**Goal:** เขย่ามือถือหรือลากกระบอกแล้วไม้เซียมซีตกลงมา ติดตั้งแอปลงหน้าจอหลักได้ ใช้ออฟไลน์ได้ และเปิดจาก GitHub Pages ได้จริง

**Architecture:** ตัวจับการเขย่าและการลากเป็นฟังก์ชันล้วนใน `src/domain/shake.ts` ทุกทางที่สุ่มผ่าน `RandomScreen` จุดเดียว ไม้ตกก่อนแล้วจึงเรียก `spinSession` ออกจากหน้ากลางทางจึงไม่เสียสิทธิ์ขอใหม่ ส่วน service worker มาจาก vite-plugin-pwa แบบรอให้ผู้ใช้กดอัปเดต และ GitHub Actions รันเทสต์ก่อนนำขึ้นทุกครั้ง

**Tech Stack:** ของเดิม เพิ่ม `vite-plugin-pwa@^2.0.0` ตัวเดียวเป็น devDependency

**Spec:** [docs/thai-menu-randomizer-plan.md](../../thai-menu-randomizer-plan.md) หัวข้อ "ข้อจำกัดที่ต้องรองรับ", "Cloudflare Pages", "หน้าจอและพฤติกรรม" และ "เฟส 5"

**แบบหน้าจอ:** [docs/design/shake-install/screens.png](../../design/shake-install/screens.png) ถ่ายจากตัวทดลองที่ผ่านเทสต์ทุกข้อในแผนนี้

**ไฟล์ที่เตรียมไว้:** `phase-5-files/` มีเทสต์ CSS ภาพกระบอก ไอคอน และไฟล์ workflow ที่ใช้ได้เลย โครงโฟลเดอร์ตรงกับ `src/` ยกเว้น `public/` ไปที่ราก repo และ `workflows/` ไปที่ `.github/workflows/` แต่ละ task บอกว่าให้ย้ายไฟล์ไหน ไฟล์ที่มีอยู่แล้วให้แทนที่ทั้งไฟล์

## สิ่งที่จะได้

- **ทุกการสุ่มมีไม้ตก** ใช้เวลา 1.3 วินาที แตะซ้ำเพื่อข้ามได้ เครื่องที่ตั้งลดการเคลื่อนไหว กดแล้วขึ้นผลทันที
- **ลากกระบอก** ด้วยเมาส์หรือนิ้ว กระบอกเอียงตามมือ ลากกลับไปมา 4 จังหวะแล้วไม้ตก ปล่อยก่อนถึงกระบอกกลับที่เดิม
- **เขย่ามือถือ** สุ่มครั้งแรกหรือขอใหม่ได้ ปิดได้ในแท็บตั้งค่า
- **ติดตั้งลงหน้าจอหลัก** มีไอคอนรูปกระบอก เปิดใช้ออฟไลน์ได้ทุกฟังก์ชัน
- **iPhone ที่เปิดใน Safari** เห็นวิธีติดตั้งก่อนหน้าถามเรื่องอาหาร ข้ามได้
- **มีรุ่นใหม่** แถบด้านบนขึ้นปุ่ม "อัปเดต" ไม่รีเฟรชเอง

## เรื่องที่ตัดสินใจไว้ในแผนนี้

1. **push เข้า `main` เมื่อไร เว็บจริงอัปเดตเมื่อนั้น** ถ้าเทสต์ไม่ผ่านจะไม่ขึ้น เว็บเปิดได้ทุกคนที่มีลิงก์ แต่ข้อมูลอยู่ในเครื่องของแต่ละคน
2. **ปุ่ม "เปิดการเขย่า" แสดงเฉพาะเครื่องที่ต้องแตะเพื่อขอสิทธิ์** สเปกเดิมให้ดูว่ามี `requestPermission` หรือไม่ แต่ลองกับ Chrome 159 แล้วพบว่ามีฟังก์ชันนี้และตอบอนุญาตโดยไม่ต้องแตะ จึงถามเงียบ ๆ หนึ่งครั้งตอนเปิด ถ้าถูกปฏิเสธเพราะยังไม่ได้แตะจึงแสดงปุ่ม
3. **ช่วงเว้น 2 วินาทีเริ่มนับหลังขึ้นผล** คนที่เขย่าค้างอยู่จึงไม่เสียสิทธิ์ขอใหม่โดยไม่ตั้งใจ
4. **สลับแท็บก่อนไม้ถึงพื้น ถือว่ายังไม่ได้สุ่ม**
5. **เปิดสองแท็บแล้วกดอัปเดตแท็บหนึ่ง** อีกแท็บไม่รีเฟรชเอง
6. **ความแรงของการเขย่าเป็นค่าที่คำนวณจากสัญญาณจำลอง** ต้องลองกับเครื่องจริงแล้วอาจต้องปรับ ค่าทั้งหมดอยู่ต้นไฟล์ `shake.ts`

## สิ่งที่เจ้าของต้องทำ

- **ก่อน push:** เปิด repo บน GitHub ไปที่ Settings > Pages แล้วเลือก Source เป็น **GitHub Actions** (ครั้งเดียว)
- **หลังขึ้นเว็บ:** ลองตาม Task 6 ขั้นที่ 4 บน Android และ iPhone

## Global Constraints

- ข้อความบนหน้าจอเป็นภาษาไทย ชื่อตัวแปรและไฟล์เป็นภาษาอังกฤษ
- ห้ามเพิ่มฟีเจอร์นอกรายการ เช่น เสียงหรือการสั่น และเพิ่ม dependency ได้เฉพาะ `vite-plugin-pwa`
- ห้ามส่งข้อมูลออกนอกเครื่อง แอปต้องไม่เรียกเว็บอื่นเลย
- `src/domain/` ห้ามใช้ `Math.random`, `Date.now`, `performance.now` หรือ API ของเบราว์เซอร์ ให้รับเวลาเป็นค่า
- `base`, `start_url`, `scope` และ `id` เป็น `/Thai-Food-Menu-Randomizer/` เหมือนกันทั้งหมด
- แอนิเมชันไม่เกิน 1.5 วินาที ปุ่มสุ่มต้องใช้แทนการเขย่าและการลากได้เสมอ
- รองรับจอกว้าง 360 px, ปุ่มอย่างน้อย 44 × 44 px และทั้งธีมสว่างและมืด
- ห้ามเขียนว่าเจ้าของแพ้หรือไม่กินอะไรลงในโค้ด เทสต์ เอกสาร หรือข้อความ commit
- ห้ามใส่ `Co-Authored-By` ผู้ลงมือ commit ในเครื่องเท่านั้น ห้าม push เพราะ push คือการขึ้นเว็บจริง
- ห้ามแก้เทสต์ให้ตรงกับโค้ด ถ้าคิดว่าเทสต์ผิดให้รายงาน

## Review Focus

1. เขย่าขณะกำลังบันทึก "เอาอันนี้": ผลต้องไม่เปลี่ยน ไม่เช่นนั้นประวัติจะไม่ตรงกับที่เห็น (Task 3)
2. ปล่อยเมาส์หลังไม้เริ่มตก: ต้องไม่นับเป็นการแตะข้าม (Task 2)
3. ลากแล้วปล่อยนอกกระบอก จากนั้นกด Enter: ต้องสุ่มได้ (Task 2)
4. เขย่าขณะเปิดแผ่นตัวกรองอยู่: ต้องไม่สุ่มข้างหลัง (Task 3)
5. รุ่นใหม่มาแต่ฐานข้อมูลในเครื่องเปิดไม่ได้: ยังต้องกดอัปเดตได้ (Task 4 `UpdateBar` อยู่นอก `App`)

---

### Task 1: ตัวจับการเขย่าและการลาก

**Files:**
- Create: `src/domain/shake.ts`
- Test: ย้าย `domain/shake.test.ts`

**Interfaces:**

```ts
export type MotionSample = { x: number; y: number; z: number; at: number }; // m/s² รวมแรงโน้มถ่วง, ms
export function createShakeDetector(): (sample: MotionSample) => boolean; // true = เขย่าครบหนึ่งครั้ง แล้วเริ่มนับใหม่
export function createDragDetector(x: number, y: number): (x: number, y: number) => boolean;
```

- [x] **Step 1: ย้ายเทสต์แล้วรันให้เห็นว่าไม่ผ่าน**

Run: `npx vitest run src/domain/shake.test.ts`
Expected: FAIL เพราะยังไม่มี `./shake`

- [x] **Step 2: เขียน `shake.ts`**

- ค่าที่ปรับได้อยู่ต้นไฟล์: `JOLT = 11` m/s², `JOLTS_NEEDED = 4`, `MAX_GAP = 500` ms, `GRAVITY_TIME = 400` ms, `DRAG_SWING = 36` px, `SWINGS_NEEDED = 4`
- เครื่องที่ไม่มีไจโรไม่ส่ง `acceleration` มาให้ จึงหาแรงโน้มถ่วงเองจาก `accelerationIncludingGravity`:

```ts
const share = 1 - Math.exp(-(sample.at - gravity.at) / GRAVITY_TIME); // gravity เริ่มจากค่าแรกที่ได้
gravity += (sample - gravity) * share; // ทำทีละแกน แล้ว jolt = sample - gravity
```

- `jolt` ที่ยาวถึง `JOLT` นับเพิ่มเมื่อทิศตรงข้ามกับครั้งก่อน (dot product < 0) ถ้าห่างจากครั้งก่อนเกิน `MAX_GAP` ให้เริ่มนับ 1 ใหม่
- การลากนับแยกแกน x กับ y แล้วใช้ค่าที่มากกว่า หนึ่งจังหวะคือขยับอย่างน้อย `DRAG_SWING` จากจุดที่เปลี่ยนทิศล่าสุด

- [x] **Step 3: ตรวจแล้ว commit**

Run: `npm test; npm run lint; npm run typecheck`
Expected: ผ่านทั้งหมด 302 ข้อ

```bash
git add -A src docs/superpowers/plans/phase-5-files
git commit -m "feat: detect shaking and dragging"
```

---

### Task 2: ไม้ตกและลากกระบอก

**Files:**
- Move: `components/Cup.tsx`, `styles/motion.css`, `test/setup.ts`, `test/motion.ts`
- Create: `src/features/random/CupStage.tsx`
- Modify: `src/features/random/RandomScreen.tsx`, `src/features/random/ResultView.tsx`, `src/main.tsx` (import `motion.css` ต่อจาก `manage.css`)
- Test: ย้าย `features/random/drop.test.tsx`

**Interfaces:**
- Consumes: `createDragDetector` จาก Task 1

```ts
export const DROP_MS = 1300;
CupStage: { dropping: boolean; hint: string; onTap: () => void; onShaken: () => void }
ResultView: เพิ่ม saving: boolean และเปลี่ยน onAccept เป็น () => void
```

- [x] **Step 1: ย้ายไฟล์ แล้วรันให้เห็นว่าไม่ผ่าน**

Run: `npx vitest run src/features/random/drop.test.tsx`
Expected: FAIL เพราะกดแล้วขึ้นผลทันที ไม่มีปุ่ม "ข้ามไปดูผล"

- [x] **Step 2: เขียน `CupStage`** เป็นปุ่มเดียวที่ครอบ `Cup`

- class: `stage`, `stage held` ตอนลาก, `stage dropping` ตอนไม้ตก
- ตัวแปร CSS: `--drop` = `${DROP_MS}ms` ตลอดเวลา ส่วนตอนลาก `--tilt` = x/5 ไม่เกิน ±20deg, `--slide` = x/3 ไม่เกิน ±40px, `--lift` = y/3 ไม่เกิน ±30px
- `aria-label`: "แตะกระบอกเซียมซีเพื่อสุ่ม" และ "ข้ามไปดูผล" ตอนไม้ตก ข้อความบนกระบอกตอนไม้ตกคือ "แตะเพื่อข้าม"
- `pointerdown` รับเฉพาะ `isPrimary` และ `button === 0` แล้วเรียก `setPointerCapture`
- ขยับเกิน 8 px ถือว่าลาก `click` ที่ตามมาหลังปล่อยต้องไม่เรียก `onTap` แต่ `click` ที่ `detail === 0` มาจากแป้นพิมพ์และต้องเรียกเสมอ
- ลากครบแล้วล้างสถานะการลากก่อนเรียก `onShaken`

- [x] **Step 3: ต่อเข้า `RandomScreen`**

- `dropping` เป็น state ของหน้านี้ ครบ `DROP_MS` แล้วจึงเรียก `spinSession`
- ปุ่มสุ่ม การแตะกระบอก และปุ่มขอใหม่ใช้ฟังก์ชันเดียวกัน: ถ้าไม้กำลังตกหรือ `matchMedia("(prefers-reduced-motion: reduce)").matches` ให้ขึ้นผลทันที นอกนั้นให้ไม้ตก การลากให้ไม้ตกเสมอ
- เริ่มไม้ตกได้เมื่อสุ่มได้จริงเท่านั้น ถ้ามีผลอยู่ต้องยังไม่บันทึก ไม่ได้กำลังบันทึก ยังเหลือสิทธิ์ และมีเมนูอื่นเหลือ
- ขอใหม่ระหว่างไม้ตก แสดงเฉพาะ `<div className="home">` ที่มีกระบอก ผลเดิมต้องไม่อยู่ให้กด
- ย้าย `saving` จาก `ResultView` มาไว้ที่นี่ Task 3 ต้องใช้
- ข้อความบนกระบอก: "แตะหรือลากกระบอกไปมา"

- [x] **Step 4: ตรวจแล้ว commit**

Run: `npm test; npm run lint; npm run typecheck`
Expected: ผ่านทั้งหมด 315 ข้อ

```bash
git add -A src docs/superpowers/plans/phase-5-files
git commit -m "feat: drop a fortune stick when tapping or dragging the cup"
```

---

### Task 3: เขย่าเครื่องและสิทธิ์เซนเซอร์

**Files:**
- Create: `src/features/random/motion.ts`
- Modify: `src/App.tsx`, `src/features/random/RandomScreen.tsx`, `src/features/settings/SettingsScreen.tsx`
- Test: ย้าย `features/random/motion.test.tsx`, `features/exclusions/exclusions.test.tsx` (แก้บรรทัดเดียว ให้หาช่องติ๊กเฉพาะในแผ่น)

**Interfaces:**
- Consumes: `createShakeDetector` จาก Task 1 และฟังก์ชันเริ่มไม้ตกจาก Task 2

```ts
export type MotionAccess = "unavailable" | "ask" | "granted" | "denied";
export type Motion = { access: MotionAccess; request: () => Promise<void> };
export function useMotion(): Motion; // เรียกใน App เพื่อให้สิทธิ์อยู่ข้ามแท็บ
export function useShake(active: boolean, onShake: () => void): boolean; // true = เซนเซอร์ส่งค่ามาจริง
RandomScreen, SettingsScreen: เพิ่ม motion: Motion
```

- [x] **Step 1: ย้ายเทสต์แล้วรันให้เห็นว่าไม่ผ่าน**

Run: `npx vitest run src/features/random/motion.test.tsx`
Expected: FAIL เพราะเขย่าแล้วไม่สุ่ม

- [x] **Step 2: เขียน `motion.ts`**

- ไม่มี `DeviceMotionEvent` = `unavailable`, ไม่มี `requestPermission` = `granted`
- มี `requestPermission` ให้เริ่มที่ `unavailable` แล้วเรียกหนึ่งครั้งใน effect: ตอบ `granted`/`denied` ใช้ตามนั้น, `prompt` หรือ promise ถูกปฏิเสธ = `ask`
- `request` เรียกจาก `onClick` โดยตรง ห้ามมี `await` ก่อนเรียก ไม่ได้ `granted` หรือเกิด error = `denied`
- `useShake` ส่ง `accelerationIncludingGravity` กับ `performance.now()` เข้า detector ข้ามเหตุการณ์ที่แกนใดเป็น `null` และเลิกฟังเมื่อออกจากหน้า

- [x] **Step 3: ต่อเข้าหน้าสุ่มและตั้งค่า**

- ฟังเมื่อ `shakeEnabled` และ `access === "granted"`
- ไม่ทำอะไรเมื่อไม้กำลังตก, ยังไม่ครบ 2000 ms หลังขึ้นผล (วัดด้วย `performance.now()`), หรือมี `dialog[open]`
- เซนเซอร์ส่งค่ามาจริงแล้ว ข้อความบนกระบอกเปลี่ยนเป็น "เขย่าเครื่อง หรือแตะกระบอก"
- ปุ่ม "เปิดการเขย่า" (`secondary`) ใต้กระบอก แสดงเมื่อ `ask`, เปิดการเขย่าไว้ และมีเมนูให้สุ่ม
- ตั้งค่า: ช่องติ๊ก "เขย่าเครื่องเพื่อสุ่ม" ต่อจากจำนวนวันพัก เปิดแล้วถ้า `ask` ให้เรียก `request` ก่อนบันทึก
- ถ้า `denied` และเปิดการเขย่าไว้ แสดง `role="status"`: "เครื่องไม่ให้ใช้เซนเซอร์ ถ้าเปลี่ยนใจให้ปิดแอปแล้วเปิดใหม่ ระหว่างนี้แตะหรือลากกระบอกแทนได้"

- [x] **Step 4: ตรวจแล้ว commit**

Run: `npm test; npm run lint; npm run typecheck`
Expected: ผ่านทั้งหมด 327 ข้อ

```bash
git add -A src docs/superpowers/plans/phase-5-files
git commit -m "feat: shake the phone to pick a menu"
```

---

### Task 4: ติดตั้ง ออฟไลน์ และอัปเดต

**Files:**
- Move: `public/` ทั้งโฟลเดอร์ไปที่ราก repo
- Create: `src/features/install/InstallScreen.tsx`, `src/features/update/UpdateBar.tsx`
- Modify: `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/App.tsx`, `src/main.tsx`, `src/styles/app.css`
- Test: ย้าย `features/install/install.test.tsx`, `features/update/update.test.tsx`

**Interfaces:**

```ts
export const shouldInstall: () => boolean; // navigator.standalone === false ซึ่งมีเฉพาะ iPhone และ iPad
InstallScreen: { onSkip: () => void }
UpdateBar: ไม่รับ props ใช้ useRegisterSW จาก "virtual:pwa-register/react"
```

- [x] **Step 1: ติดตั้ง `npm i -D vite-plugin-pwa@^2.0.0` ย้ายเทสต์ แล้วรันให้เห็นว่าไม่ผ่าน**

`npm audit` จะเตือน `glob`/`minimatch` ที่ `workbox-build` ใช้ตอน build เท่านั้น ไม่ได้อยู่ในแอป ห้ามใช้ `npm audit fix --force` เพราะจะถอยรุ่นปลั๊กอิน

- [x] **Step 2: ตั้งค่า**

- `vite.config.ts`: `base` และ `VitePWA({ registerType: "prompt", manifest, workbox: { globPatterns: ["**/*.{js,css,html,svg,png,woff2}"] } })`
- manifest: `name` "สุ่มเมนูอาหารไทย", `short_name` "สุ่มเมนู", `description` "สุ่มเมนูอาหารไทยแบบเซียมซี ใช้ออฟไลน์ได้", `lang` "th", `display` "standalone", `background_color` และ `theme_color` "#FFFFFF", ไอคอน `icon-192.png`, `icon-512.png` และ `icon-maskable-512.png` (`purpose: "maskable"`)
- `tsconfig.json`: เพิ่ม `vite-plugin-pwa/react` ใน `types`
- `index.html`: แทน `data:,` ด้วย `/icon.svg`, เพิ่ม `apple-touch-icon` และ `theme-color` สว่าง `#FFFFFF` มืด `#18221C` อย่าใส่ `viewport-fit=cover`

- [x] **Step 3: เขียน `InstallScreen`** แสดงก่อนหน้าถามครั้งแรกเมื่อ `shouldInstall()` และยังไม่ผ่านหน้าถาม ข้อความตาม `screens.png` กดข้ามแล้วไปหน้าถาม ไม่ต้องจำลงเครื่อง

- [x] **Step 4: เขียน `UpdateBar`**

- แสดงเมื่อ `needRefresh` เป็นจริง: `role="status"` "มีแอปรุ่นใหม่" กับปุ่ม "อัปเดต"
- `onNeedReload` เกิดในทุกแท็บเมื่อแท็บใดแท็บหนึ่งกดอัปเดต ให้ `location.reload()` เฉพาะแท็บที่ผู้ใช้กด แท็บอื่นจำไว้ แล้วโหลดใหม่เมื่อผู้ใช้กดปุ่มในแท็บนั้น
- เรียก `registration.update()` ทุกครั้งที่กลับมาเห็นแอป (`visibilitychange`) เพราะแอปที่ติดตั้งแล้วมักเปิดค้างไว้ ออฟไลน์อยู่ให้เงียบ
- render ใน `main.tsx` เหนือหน้าจอทุกแบบ รวมหน้าที่เปิดฐานข้อมูลไม่ได้
- `app.css`: `#root` เป็น flex แนวตั้งสูง `100dvh` ส่วน `.app` เป็น `flex: 1; min-height: 0; width: 100%` แถบอัปเดตจึงไม่ดันแถบล่างหลุดจอ

- [x] **Step 5: ตรวจแล้ว commit**

Run: `npm test; npm run lint; npm run build`
Expected: ผ่านทั้งหมด 335 ข้อ และ build สร้าง `dist/sw.js` กับ `dist/manifest.webmanifest`

```bash
git add -A package.json package-lock.json vite.config.ts tsconfig.json index.html public src docs/superpowers/plans/phase-5-files
git commit -m "feat: install, work offline and offer updates"
```

---

### Task 5: ขึ้น GitHub Pages อัตโนมัติ

**Files:**
- Move: `workflows/deploy.yml` ไปที่ `.github/workflows/deploy.yml`

- [x] **Step 1: ย้ายไฟล์** `phase-5-files/` ต้องไม่เหลือไฟล์
- [x] **Step 2: รันคำสั่งเดียวกับ workflow ในเครื่อง**

Run: `npm ci; npm test; npm run lint; npm run build`
Expected: ผ่านทั้งหมด

- [x] **Step 3: commit** ห้าม push

```bash
git add -A .github docs/superpowers/plans/phase-5-files
git commit -m "ci: test and deploy to github pages"
```

---

### Task 6: ตรวจจริงและปิดเฟส

**Files:**
- Modify: `docs/thai-menu-randomizer-plan.md`, แผนนี้

- [x] **Step 1: เปิด build ใน Chrome** (`npm run build` แล้ว `npx vite preview`)
  - จอ 360 × 640 และ 390 × 844: ไม่มีอะไรล้น ปุ่มไม่เล็กกว่า 44 × 44 px และหน้าตาตรงกับ `screens.png` ทั้งธีมสว่างและมืด
  - ไม้ตกหน้ากระบอก ใช้เวลาไม่เกิน 1.5 วินาที ลากด้วยเมาส์และด้วยการแตะได้ ปล่อยก่อนถึงแล้วไม่สุ่ม
  - จำลอง `devicemotion` แล้วเขย่าได้ และจำลอง iPhone ที่ต้องแตะก่อนได้ทั้งตอนอนุญาตและปฏิเสธ
  - ปิดเซิร์ฟเวอร์แล้วรีเฟรช: ใช้ได้ทุกแท็บ ภาพและตัวอักษรครบ
  - build ใหม่ทับ: ขึ้นแถบอัปเดต ไม่รีเฟรชเอง กดแล้วได้รุ่นใหม่และข้อมูลยังอยู่ ลองทั้งแท็บเดียวและสองแท็บ
  - ไม่มีคำขอไปเว็บอื่น และ Console ไม่มี error
- [x] **Step 2: ผู้ลงมือหยุดที่นี่** commit `docs: record phase 5 checks` ติ๊กเฉพาะข้อที่ตรวจแล้วจริง ห้ามติ๊กข้อที่ต้องใช้เว็บจริงหรือมือถือจริง
- [x] **Step 3: ผู้ตรวจ** ตรวจอิสระแล้ว push รอ Cloudflare Pages build ผ่าน จากนั้นเปิด https://kinaraidee.pages.dev แล้วรีเฟรช ต้องไม่เจอ 404 และใช้ออฟไลน์ได้
- [x] **Step 4: เจ้าของลองบนเครื่องจริง**
  - **Android (Chrome):** ติดตั้งจากเมนูจุดสามจุด, เขย่าแล้วไม้ตก, เดินถือเครื่องแล้วไม่สุ่มเอง, เปิดโหมดเครื่องบินแล้วใช้ได้ครบ
  - **iPhone (Safari):** เห็นวิธีติดตั้งและทำตามได้จริง, เปิดจากไอคอนแล้วแตะ "เปิดการเขย่า", เขย่าแล้วไม้ตก, ปิดแอปแล้วเปิดใหม่ต้องแตะเปิดอีกไหม, เขย่าหลังพิมพ์ค้นหาแล้ว iPhone ถามเลิกทำการพิมพ์ไหม
- [x] **Step 5: ผู้ตรวจปรับความแรงตามผลลองจริงถ้าจำเป็น** แล้วติ๊กข้อที่เหลือและเปลี่ยนสถานะแผนนี้เป็นเสร็จ
