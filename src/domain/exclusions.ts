import { PROTEIN_INGREDIENTS, SEASONING_SOURCES } from "./ingredients";
import {
  SEASONINGS, type Exclusion, type ExclusionResult, type Hazard, type Ingredient, type MayContainPolicy, type MenuItem,
  type Protein, type Seasoning, type Warning,
} from "./types";

// ค่าในแต่ละส่วนผสมบอกว่าให้ทำอย่างไรเมื่ออยู่ในกลุ่มต้องถามร้าน
type Banned = { ingredients: Map<Ingredient, MayContainPolicy>; customIds: Set<string> };

function seasoningsMadeFrom(ingredient: Ingredient): Seasoning[] {
  return SEASONINGS.filter((seasoning) => SEASONING_SOURCES[seasoning].some((source) => source === ingredient));
}

// รวมจากทุกรายการก่อน การปลดเครื่องปรุงของรายการหนึ่งจึงไม่ลบล้างข้อห้ามของรายการอื่น
function collectBanned(exclusions: Exclusion[]): Banned {
  const banned: Banned = { ingredients: new Map(), customIds: new Set() };
  for (const { target, level, allowedSeasonings, onMayContain } of exclusions) {
    if (target.kind === "custom") {
      banned.customIds.add(target.customId);
      continue;
    }
    const affected: Ingredient[] = [target.ingredient];
    if (level === "allergy") {
      affected.push(...seasoningsMadeFrom(target.ingredient).filter((item) => !allowedSeasonings.includes(item)));
    }
    // รายการแพ้ที่ไม่มีค่า onMayContain ให้ตัดออก เพราะปลอดภัยกว่า
    const policy: MayContainPolicy = level === "allergy" && onMayContain !== "ask" ? "cut" : "ask";
    for (const ingredient of affected) {
      if (banned.ingredients.get(ingredient) !== "cut") banned.ingredients.set(ingredient, policy);
    }
  }
  return banned;
}

function unverifiedHazards(exclusions: Exclusion[]): Hazard[] {
  const hazards = exclusions
    .filter((exclusion) => exclusion.level === "allergy")
    .map(({ target }): Hazard =>
      target.kind === "custom" ? `unverified:custom:${target.customId}` : `unverified:${target.ingredient}`,
    );
  return [...new Set(hazards)];
}

// สิ่งที่มีแน่ ตัดเมนูทุกระดับจนกว่าผู้ใช้จะยืนยัน
function certainHazards(menu: MenuItem, exclusions: Exclusion[], banned: Banned, edible: Protein[]): Hazard[] {
  const contained = menu.contains.filter((ingredient) => banned.ingredients.has(ingredient));
  const tagged = menu.customContains.filter((id) => banned.customIds.has(id)).map((id): Hazard => `custom:${id}`);
  const proteins = edible.length === 0 ? menu.proteinOptions.map((protein): Hazard => `protein:${protein}`) : [];
  const unverified = menu.ingredientsKnown ? [] : unverifiedHazards(exclusions);
  return [...contained, ...tagged, ...proteins, ...unverified];
}

export function applyExclusions(menu: MenuItem, exclusions: Exclusion[]): ExclusionResult {
  const banned = collectBanned(exclusions);
  const isBanned = (ingredients: Ingredient[]) => ingredients.some((item) => banned.ingredients.has(item));

  const edible = menu.proteinOptions.filter((protein) => !isBanned(PROTEIN_INGREDIENTS[protein]));
  const certain = certainHazards(menu, exclusions, banned, edible);
  const toAsk = menu.mayContain.filter((ingredient) => banned.ingredients.has(ingredient));
  const cutting = [...certain, ...toAsk.filter((ingredient) => banned.ingredients.get(ingredient) === "cut")];
  const hazards = [...new Set(cutting)].filter((hazard) => !menu.confirmedSafe.includes(hazard));
  if (hazards.length > 0) return { status: "cut", hazards };

  // เนื้อที่ไม่กินออกได้เฉพาะเมื่อไม่เหลือเนื้ออื่นและผู้ใช้ยืนยันเนื้อนั้นแล้ว
  const proteins = edible.length > 0
    ? edible
    : menu.proteinOptions.filter((protein) => menu.confirmedSafe.includes(`protein:${protein}`));
  const addOns = menu.addOns.filter((addOn) => !isBanned(addOn.contains));
  const warnings: Warning[] = [
    ...toAsk.map((hazard): Warning => ({ kind: "ask", hazard })),
    ...certain.map((hazard): Warning => ({ kind: "confirmed", hazard })),
  ];
  return { status: "ok", candidate: { menu, proteins, spices: menu.spiceOptions, addOns, warnings } };
}
