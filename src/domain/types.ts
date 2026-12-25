export const PROTEINS = [
  "pork", "crispy_pork", "chicken", "beef", "duck", "fish", "shrimp", "squid", "tofu", "egg", "none",
] as const;
export const MAIN_INGREDIENTS = [
  "pork", "chicken", "beef", "duck", "fish", "shrimp", "crab", "mollusc", "squid", "egg", "milk",
  "peanut", "tree_nut", "soy", "wheat", "sesame",
] as const;
export const SEASONINGS = [
  "shrimp_paste", "fish_sauce", "fermented_fish", "oyster_sauce", "soy_sauce",
] as const;
export const THEMES = ["pandan", "taro", "pink", "tea"] as const;
export const MAX_REST_DAYS = 30;

export type MenuItem = {
  id: string; // เมนูตั้งต้นใช้ id คงที่ เช่น "seed-pad-kaprao"
  name: string;
  category: "rice" | "noodle" | "curry" | "stirfry" | "salad" | "dip";
  proteinOptions: Protein[]; // ["none"] = ไม่มีเนื้อสัตว์, [] = ยังไม่ระบุ
  spiceOptions: (0 | 1 | 2 | 3)[]; // [] = ยังไม่ระบุ
  addOns: { name: string; contains: Ingredient[] }[]; // เช่น ไข่ดาว มี egg
  contains: Ingredient[]; // มีแน่และเอาออกไม่ได้ ไม่รวมเนื้อที่เลือกได้
  mayContain: Ingredient[]; // บางร้านใส่ หรือขอไม่ใส่ได้
  customContains: string[]; // id ของ CustomIngredient ที่ผู้ใช้ติดแท็กเอง
  confirmedSafe: CutReason[]; // สิ่งที่ผู้ใช้ยืนยันว่ากินได้ในเมนูนี้
  ingredientsKnown: boolean; // false = ผู้ใช้ยังไม่ยืนยันว่าระบุส่วนผสมครบ
  price: 1 | 2 | 3 | null; // ถูก, กลาง, แพง, null = ยังไม่ระบุ
  sources: ("cook" | "buy")[]; // [] = ยังไม่ระบุ
  origin: "seed" | "user";
  editedFields: string[]; // ช่องของเมนูตั้งต้นที่ผู้ใช้แก้แล้ว
  favorite: boolean;
  hidden: boolean;
};
export type Collection = { id: string; name: string; menuIds: string[] };
export type HistoryEntry = {
  id: string;
  menuId: string;
  eatenAt: number;
  // เก็บผลเป็นข้อความด้วย เพื่อให้ประวัติอ่านได้แม้เมนูถูกแก้
  label: string;
};
export type CustomIngredient = { id: string; name: string };
export type Exclusion = {
  target:
    | { kind: "builtin"; ingredient: Ingredient }
    | { kind: "custom"; customId: string };
  level: ExclusionLevel;
  allowedSeasonings: Seasoning[]; // เครื่องปรุงที่ผู้ใช้ยืนยันว่ากินได้ ใช้เฉพาะ allergy
  onMayContain: MayContainPolicy; // ใช้เฉพาะ allergy ส่วน dislike เป็น ask เสมอ
};
export type Settings = {
  restDays: number; // ค่าเริ่มต้น 3, 0 = ปิด
  exclusions: Exclusion[];
  pickedMenuIds: string[]; // เมนูที่ติ๊กเลือกเองครั้งล่าสุด
  shakeEnabled: boolean;
  onboarded: boolean; // เคยผ่านหรือข้ามหน้าถามครั้งแรกแล้ว
  seedVersion: number;
  theme: Theme; // สีของแอป
  darkMode: boolean;
};
export type Theme = (typeof THEMES)[number];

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
export type ExclusionLevel = "allergy" | "dislike";
export type MayContainPolicy = "cut" | "ask";

// สิ่งที่เป็นปัญหาในเมนู แยกชนิดไว้เพื่อให้การยืนยันมีผลเฉพาะเรื่องที่ผู้ใช้เห็นตอนกด
export type Hazard =
  | Ingredient
  | `custom:${string}`
  | `protein:${Protein}` // เนื้อทุกตัวเลือกของเมนูเป็นสิ่งที่ไม่กิน
  | `unverified:${string}`; // ยังไม่ระบุส่วนผสม และผู้ใช้แพ้สิ่งนี้
// เหตุผลที่เมนูถูกตัด certain = มีแน่, ไม่ใช่แค่บางร้านใส่
export type CutReason = { hazard: Hazard; level: ExclusionLevel; certain: boolean };
export type Warning = { kind: "ask" | "confirmed"; hazard: Hazard };

// เมนูพร้อมตัวเลือกที่เหลือหลังตัด ส่วน menu เก็บข้อมูลเดิมไว้ครบ
export type Candidate = {
  menu: MenuItem;
  proteins: Protein[];
  spices: SpiceLevel[];
  addOns: AddOn[];
  warnings: Warning[];
};
export type ExclusionResult =
  | { status: "ok"; candidate: Candidate }
  | { status: "cut"; reasons: CutReason[] };
