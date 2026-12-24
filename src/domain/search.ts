import { INGREDIENT_LABELS } from "./label";
import { MAIN_INGREDIENTS, SEASONINGS, type Ingredient } from "./types";

// NFKC แตกสระอำเป็นรูปเดียวกันไม่ว่าจะพิมพ์มาแบบไหน
export function searchKey(text: string): string {
  return text.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
}

// ของในรายการที่ชื่อตรงหรือใกล้กับที่พิมพ์ ของที่พิมพ์เองตัดเมนูให้อัตโนมัติไม่ได้
export function similarIngredients(name: string): { exact: Ingredient | null; similar: Ingredient[] } {
  const key = searchKey(name);
  if (!key) return { exact: null, similar: [] };
  const all: Ingredient[] = [...MAIN_INGREDIENTS, ...SEASONINGS];
  const labelKey = (ingredient: Ingredient) => searchKey(INGREDIENT_LABELS[ingredient]);
  return {
    exact: all.find((ingredient) => labelKey(ingredient) === key) ?? null,
    similar: all.filter((ingredient) => labelKey(ingredient).includes(key) || key.includes(labelKey(ingredient))),
  };
}
