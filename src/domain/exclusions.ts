import { PROTEIN_INGREDIENTS, SEASONING_SOURCES } from "./ingredients";
import { SEASONINGS, type Exclusion, type ExclusionResult, type Ingredient, type MenuItem, type Seasoning } from "./types";

type Banned = { ingredients: Set<Ingredient>; customIds: Set<string> };

function seasoningsMadeFrom(ingredient: Ingredient): Seasoning[] {
  return SEASONINGS.filter((seasoning) => SEASONING_SOURCES[seasoning].some((source) => source === ingredient));
}

// รวมจากทุกรายการก่อน การปลดเครื่องปรุงของรายการหนึ่งจึงไม่ลบล้างข้อห้ามของรายการอื่น
function collectBanned(exclusions: Exclusion[]): Banned {
  const banned: Banned = { ingredients: new Set(), customIds: new Set() };
  for (const { target, level, allowedSeasonings } of exclusions) {
    if (target.kind === "custom") {
      banned.customIds.add(target.customId);
      continue;
    }
    banned.ingredients.add(target.ingredient);
    if (level !== "allergy") continue;
    for (const seasoning of seasoningsMadeFrom(target.ingredient)) {
      if (!allowedSeasonings.includes(seasoning)) banned.ingredients.add(seasoning);
    }
  }
  return banned;
}

export function applyExclusions(menu: MenuItem, exclusions: Exclusion[]): ExclusionResult {
  const banned = collectBanned(exclusions);
  const isBanned = (ingredients: Ingredient[]) => ingredients.some((item) => banned.ingredients.has(item));

  if (isBanned(menu.contains) || menu.customContains.some((id) => banned.customIds.has(id))) {
    return { status: "blocked" };
  }
  const proteins = menu.proteinOptions.filter((protein) => !isBanned(PROTEIN_INGREDIENTS[protein]));
  if (menu.proteinOptions.length > 0 && proteins.length === 0) return { status: "blocked" };
  if (!menu.ingredientsKnown && exclusions.some((exclusion) => exclusion.level === "allergy")) {
    return { status: "unverified" };
  }
  const addOns = menu.addOns.filter((addOn) => !isBanned(addOn.contains));
  return { status: "ok", candidate: { menu, proteins, spices: menu.spiceOptions, addOns } };
}
