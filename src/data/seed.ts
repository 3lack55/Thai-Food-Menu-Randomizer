import type { MenuItem, Price } from "../domain/types";

// ช่องที่ชุดตั้งต้นเป็นเจ้าของ ช่องอื่นเป็นของผู้ใช้
export const SEED_FIELDS = [
  "name", "category", "proteinOptions", "spiceOptions", "addOns", "contains", "mayContain", "price", "sources",
] as const;
export type SeedField = (typeof SEED_FIELDS)[number];
export type SeedMenu = Pick<MenuItem, "id" | Exclude<SeedField, "price">> & { price: Price };

function newSeedItem(seed: SeedMenu): MenuItem {
  return {
    ...seed,
    customContains: [],
    confirmedSafe: [],
    ingredientsKnown: true,
    origin: "seed",
    editedFields: [],
    favorite: false,
    hidden: false,
  };
}

function uneditedValues(seed: SeedMenu, editedFields: string[]): Partial<SeedMenu> {
  const unedited = SEED_FIELDS.filter((field) => !editedFields.includes(field));
  return Object.fromEntries(unedited.map((field) => [field, seed[field]]));
}

export function mergeSeed(existing: MenuItem | undefined, seed: SeedMenu): MenuItem {
  const defaults = newSeedItem(seed);
  if (!existing) return defaults;
  // ข้อมูลที่บันทึกก่อนมีช่องใหม่ ได้ค่าเริ่มต้นของช่องที่ขาด
  return { ...defaults, ...existing, ...uneditedValues(seed, existing.editedFields) };
}
