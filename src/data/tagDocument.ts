import { applyExclusions } from "../domain/exclusions";
import { PROTEIN_INGREDIENTS, SEASONING_SOURCES } from "../domain/ingredients";
import { CATEGORY_LABELS, INGREDIENT_LABELS, PRICE_LABELS, PROTEIN_LABELS, SOURCE_LABELS, SPICE_LABELS } from "../domain/label";
import { MAIN_INGREDIENTS, SEASONINGS, type Category, type Exclusion, type Ingredient, type MayContainPolicy, type MenuItem } from "../domain/types";
import { mergeSeed, type SeedMenu } from "./seed";

const INTRO = `# แท็กเมนูตั้งต้น

ไฟล์นี้ต้องตรงกับ \`src/data/seedMenus.ts\` เสมอ มีเทสต์เทียบให้ แท็กอิงสูตรทั่วไป ถ้าแพ้อาหารให้ถามร้านทุกครั้ง

**หลักที่ใช้ติดแท็ก**

- **มีแน่** คือส่วนที่ร้านส่วนใหญ่ใส่และเอาออกไม่ได้ เช่น กะปิในพริกแกง
- **ถามร้านก่อน** คือบางร้านใส่ หรือโรยแยกจนขอไม่ใส่ได้ เช่น ถั่วลิสงในผัดไทย ถ้าไม่แน่ใจว่ามีไหมให้ใส่ไว้กลุ่มนี้
- น้ำซุปก๋วยเตี๋ยว สุกี้น้ำ โจ๊ก และข้าวต้ม อาจต้มจากกระดูกหมู จึงต้องถามร้านแม้เลือกเนื้ออื่น
- น้ำพริกเผาถือว่ามีกุ้งแห้งกับกะปิ
- เต้าเจี้ยวนับเป็นซีอิ๊ว ส่วนไตปลาและน้ำบูดูนับเป็นปลาร้า
- งบต่อจาน: ถูกไม่เกินราว 60 บาท กลางราว 60–120 บาท แพงเกิน 120 บาท
- ยังไม่มีแท็กของกะทิ เครื่องใน เลือด ผงชูรส และผัก ถ้าไม่กินสิ่งเหล่านี้ต้องพิมพ์เพิ่มเองในแอป`;

const list = (items: string[]) => items.join(", ") || "-";
const ingredients = (items: Ingredient[]) => list(items.map((item) => INGREDIENT_LABELS[item]));

function row(menu: SeedMenu): string {
  const cells = [
    menu.name,
    list(menu.proteinOptions.map((protein) => PROTEIN_LABELS[protein])),
    ingredients(menu.contains),
    ingredients(menu.mayContain),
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
    "| เมนู | เนื้อที่เลือกได้ | มีแน่ | ถามร้านก่อน | ของเพิ่ม | ความเผ็ด | งบ | ที่มา | id |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ...menus.filter((menu) => menu.category === category).map(row),
  ].join("\n");
}

function ingredientSection(ingredient: Ingredient, menus: MenuItem[]): string {
  const exclusion = { target: { kind: "builtin" as const, ingredient }, allowedSeasonings: [] };
  const cutBy = (level: Exclusion["level"], onMayContain: MayContainPolicy) =>
    menus.filter((menu) => applyExclusions(menu, [{ ...exclusion, level, onMayContain }]).status === "cut");
  const left = (cut: MenuItem[]) => menus.length - cut.length;

  const certain = cutBy("dislike", "ask");
  const possible = menus.filter((menu) => !certain.includes(menu) && menu.mayContain.includes(ingredient));
  const optional = menus.filter(
    (menu) =>
      !certain.includes(menu) &&
      !possible.includes(menu) &&
      (menu.proteinOptions.some((protein) => PROTEIN_INGREDIENTS[protein].includes(ingredient)) ||
        menu.addOns.some((addOn) => addOn.contains.includes(ingredient))),
  );
  const seasonings = SEASONINGS.filter((seasoning) => SEASONING_SOURCES[seasoning].some((source) => source === ingredient));
  const group = (title: string, found: MenuItem[]) => `- ${title} (${found.length}): ${list(found.map((menu) => menu.name))}`;
  const lines = [
    `### ${INGREDIENT_LABELS[ingredient]}`,
    "",
    group("มีแน่", certain),
    group("ถามร้านก่อน", possible),
    group("มีเฉพาะบางตัวเลือก", optional),
  ];
  if (seasonings.length > 0) lines.push(`- ถ้าตั้งเป็นแพ้ จะนับ ${ingredients(seasonings)} ด้วย`);
  lines.push(
    `- เหลือสุ่มได้จาก ${menus.length}: ไม่ชอบ ${left(certain)}, แพ้แบบตัดออกก่อน ${left(cutBy("allergy", "cut"))}, แพ้แบบถามร้าน ${left(cutBy("allergy", "ask"))}`,
  );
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
