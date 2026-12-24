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
