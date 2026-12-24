import type { MenuDraft } from "../../data/menus";
import { searchKey } from "../../domain/search";
import { toggled } from "../../domain/toggled";
import type { AddOn, Category, Ingredient, MenuItem } from "../../domain/types";

export type FormValues = Omit<MenuDraft, "category"> & { category: Category | null };

export function formValues(menu: MenuItem | null): FormValues {
  if (!menu) {
    return {
      name: "", category: null, proteinOptions: [], spiceOptions: [], addOns: [], contains: [], mayContain: [],
      price: null, sources: [], customContains: [], ingredientsKnown: false, hidden: false,
    };
  }
  const {
    name, category, proteinOptions, spiceOptions, addOns, contains, mayContain, price, sources, customContains,
    ingredientsKnown, hidden,
  } = menu;
  return {
    name, category, proteinOptions, spiceOptions, addOns, contains, mayContain, price, sources, customContains,
    ingredientsKnown, hidden,
  };
}

export function toDraft(values: FormValues): MenuDraft | null {
  const name = values.name.trim();
  const { category } = values;
  if (!name || !category) return null;
  const addOns = values.addOns.map((addOn) => ({ ...addOn, name: addOn.name.trim() })).filter((addOn) => addOn.name);
  return { ...values, name, category, addOns };
}

// ส่วนผสมหนึ่งอยู่ได้กลุ่มเดียว เลือกกลุ่มหนึ่งจึงเอาออกจากอีกกลุ่ม
export function toggleIngredient(values: FormValues, group: "contains" | "mayContain", ingredient: Ingredient): FormValues {
  const other = group === "contains" ? "mayContain" : "contains";
  return {
    ...values,
    [group]: toggled(values[group], ingredient),
    [other]: values[other].filter((item) => item !== ingredient),
  };
}

// ของเพิ่มที่เพิ่งเพิ่มหรือเปลี่ยนชื่อ แอปยังไม่รู้ว่ามีอะไร ผู้ใช้ต้องยืนยันใหม่ แถวที่ไม่มีชื่อไม่ถูกบันทึกจึงไม่นับ
export function setAddOns(values: FormValues, addOns: AddOn[]): FormValues {
  const removed = addOns.length < values.addOns.length;
  const needsConfirm = !removed && addOns.some(({ name }, index) => name.trim() && name !== values.addOns[index]?.name);
  return { ...values, addOns, ingredientsKnown: values.ingredientsKnown && !needsConfirm };
}

export function sameNameMenu(menus: MenuItem[], name: string, ownId: string | undefined): MenuItem | undefined {
  const key = searchKey(name);
  if (!key) return undefined;
  return menus.find((menu) => menu.id !== ownId && searchKey(menu.name) === key);
}
