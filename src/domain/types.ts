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

export type MenuItem = {
  id: string; // เมนูตั้งต้นใช้ id คงที่ เช่น "seed-pad-kaprao"
  name: string;
  category: "rice" | "noodle" | "curry" | "stirfry" | "salad" | "dip";
  proteinOptions: Protein[]; // ["none"] = ไม่มีเนื้อสัตว์, [] = ยังไม่ระบุ
  spiceOptions: (0 | 1 | 2 | 3)[]; // [] = ยังไม่ระบุ
  addOns: { name: string; contains: Ingredient[] }[]; // เช่น ไข่ดาว มี egg
  contains: Ingredient[]; // ส่วนผสมประจำเมนู ไม่รวมเนื้อที่เลือกได้
  customContains: string[]; // id ของ CustomIngredient ที่ผู้ใช้ติดแท็กเอง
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
  level: "allergy" | "dislike";
  allowedSeasonings: Seasoning[]; // เครื่องปรุงที่ผู้ใช้ยืนยันว่ากินได้ ใช้เฉพาะ allergy
};
export type Settings = {
  restDays: number; // ค่าเริ่มต้น 3, 0 = ปิด
  exclusions: Exclusion[];
  pickedMenuIds: string[]; // เมนูที่ติ๊กเลือกเองครั้งล่าสุด
  shakeEnabled: boolean;
  onboarded: boolean; // เคยผ่านหรือข้ามหน้าถามครั้งแรกแล้ว
  seedVersion: number;
};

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
