import { z } from "zod";
import { MAIN_INGREDIENTS, MAX_REST_DAYS, PROTEINS, SEASONINGS, THEMES, type MenuItem } from "../domain/types";
import type { BackupData } from "./backup";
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

const id = z.string().min(1);
const table = <T extends z.ZodType<{ id: string }>>(row: T) =>
  z.array(row).refine((rows) => new Set(rows.map((item) => item.id)).size === rows.length, "id ซ้ำ");

const settingsSchema = z.strictObject({
  restDays: z.int().min(0).max(MAX_REST_DAYS),
  exclusions: z.array(z.strictObject({
    target: z.discriminatedUnion("kind", [
      z.strictObject({ kind: z.literal("builtin"), ingredient }),
      z.strictObject({ kind: z.literal("custom"), customId: id }),
    ]),
    level: z.enum(["allergy", "dislike"]),
    allowedSeasonings: uniqueArray(z.enum(SEASONINGS)),
    onMayContain: z.enum(["cut", "ask"]),
  })),
  pickedMenuIds: z.array(id),
  shakeEnabled: z.boolean(),
  onboarded: z.boolean(),
  seedVersion: z.int().min(0),
  theme: z.enum(THEMES),
  darkMode: z.boolean().default(false), // ไฟล์ที่สำรองก่อนมีโหมดมืดไม่มีช่องนี้
});

export const backupDataSchema: z.ZodType<BackupData> = z
  .strictObject({
    menus: table(menuItemSchema),
    collections: table(z.strictObject({ id, name, menuIds: z.array(id) })),
    history: table(z.strictObject({ id, menuId: id, eatenAt: z.number(), label: z.string() })),
    customIngredients: table(z.strictObject({ id, name })),
    settings: settingsSchema,
  })
  // รายการแพ้ที่ชี้ไปของที่ไม่มีจะไม่ตัดอะไรเลยโดยที่ผู้ใช้ไม่รู้
  .refine(({ customIngredients, settings }) => {
    const known = new Set(customIngredients.map((item) => item.id));
    return settings.exclusions.every(({ target }) => target.kind !== "custom" || known.has(target.customId));
  }, "รายการไม่กินชี้ไปของที่ไม่มี");
