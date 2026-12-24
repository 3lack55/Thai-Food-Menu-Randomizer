import type { Ingredient, MainIngredient, Protein, Seasoning } from "./types";

export const PROTEIN_INGREDIENTS: Record<Protein, Ingredient[]> = {
  pork: ["pork"],
  crispy_pork: ["pork"],
  chicken: ["chicken"],
  beef: ["beef"],
  duck: ["duck"],
  fish: ["fish"],
  shrimp: ["shrimp"],
  squid: ["squid"],
  tofu: ["soy"],
  egg: ["egg"],
  none: [],
};

export const SEASONING_SOURCES: Record<Seasoning, MainIngredient[]> = {
  shrimp_paste: ["shrimp"],
  fish_sauce: ["fish"],
  fermented_fish: ["fish"],
  oyster_sauce: ["mollusc"],
  soy_sauce: ["soy", "wheat"],
};
