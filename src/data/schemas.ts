import { z } from "zod";
import { MAIN_INGREDIENTS, PROTEINS, SEASONINGS, type MenuItem } from "../domain/types";
import type { SeedMenu } from "./seed";

const uniqueArray = <T extends z.ZodType>(item: T) =>
  z.array(item).refine((values) => new Set(values).size === values.length, "มีค่าซ้ำ");

const name = z.string().min(1).refine((value) => value === value.trim(), "มีช่องว่างหัวท้าย");
const ingredient = z.enum([...MAIN_INGREDIENTS, ...SEASONINGS]);
const price = z.literal([1, 2, 3]);
// รูปแบบต้องตรงกับชนิด Hazard
const hazard = z.union([
  ingredient,
  z.templateLiteral(["custom:", z.string().min(1)]),
  z.templateLiteral(["protein:", z.enum(PROTEINS)]),
  z.templateLiteral(["unverified:", z.string().min(1)]),
]);

// ช่องที่เมนูทุกชนิดตรวจเหมือนกัน
const commonShape = {
  name,
  category: z.enum(["rice", "noodle", "curry", "stirfry", "salad", "dip"]),
  addOns: z.array(z.strictObject({ name, contains: uniqueArray(ingredient) })),
  contains: uniqueArray(ingredient),
  mayContain: uniqueArray(ingredient),
};
const proteinOptions = uniqueArray(z.enum(PROTEINS));
const spiceOptions = uniqueArray(z.literal([0, 1, 2, 3]));
const sources = uniqueArray(z.enum(["cook", "buy"]));

export const menuItemSchema: z.ZodType<MenuItem> = z.strictObject({
  ...commonShape,
  id: z.string().min(1),
  proteinOptions,
  spiceOptions,
  price: price.nullable(),
  sources,
  customContains: uniqueArray(z.string().min(1)),
  confirmedSafe: z.array(z.strictObject({ hazard, level: z.enum(["allergy", "dislike"]), certain: z.boolean() })),
  ingredientsKnown: z.boolean(),
  origin: z.enum(["seed", "user"]),
  editedFields: uniqueArray(z.string()),
  favorite: z.boolean(),
  hidden: z.boolean(),
});

// เมนูตั้งต้นต้องระบุครบ ห้ามมีค่า "ยังไม่ระบุ"
export const seedMenuSchema: z.ZodType<SeedMenu> = z.strictObject({
  ...commonShape,
  id: z.string().regex(/^seed-[a-z]+(-[a-z]+)*$/),
  proteinOptions: proteinOptions.min(1),
  spiceOptions: spiceOptions.min(1),
  price,
  sources: sources.min(1),
});
