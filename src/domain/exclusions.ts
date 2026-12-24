import { PROTEIN_INGREDIENTS, SEASONING_SOURCES } from "./ingredients";
import {
  SEASONINGS, type CutReason, type Exclusion, type ExclusionLevel, type ExclusionResult, type Hazard, type Ingredient,
  type MayContainPolicy, type MenuItem, type Protein, type Seasoning, type Warning,
} from "./types";

type Ban = { level: ExclusionLevel; policy: MayContainPolicy };
type Banned = { ingredients: Map<Ingredient, Ban>; customIds: Map<string, ExclusionLevel> };

export function seasoningsMadeFrom(ingredient: Ingredient): Seasoning[] {
  return SEASONINGS.filter((seasoning) => SEASONING_SOURCES[seasoning].some((source) => source === ingredient));
}

function stricterLevel(a: ExclusionLevel | undefined, b: ExclusionLevel): ExclusionLevel {
  return a === "allergy" ? a : b;
}

// รวมจากทุกรายการก่อน การปลดเครื่องปรุงของรายการหนึ่งจึงไม่ลบล้างข้อห้ามของรายการอื่น
function collectBanned(exclusions: Exclusion[]): Banned {
  const banned: Banned = { ingredients: new Map(), customIds: new Map() };
  for (const { target, level, allowedSeasonings, onMayContain } of exclusions) {
    if (target.kind === "custom") {
      banned.customIds.set(target.customId, stricterLevel(banned.customIds.get(target.customId), level));
      continue;
    }
    const affected: Ingredient[] = [target.ingredient];
    if (level === "allergy") {
      affected.push(...seasoningsMadeFrom(target.ingredient).filter((item) => !allowedSeasonings.includes(item)));
    }
    // รายการแพ้ที่ไม่มีค่า onMayContain ให้ตัดออก เพราะปลอดภัยกว่า
    const policy: MayContainPolicy = level === "allergy" && onMayContain !== "ask" ? "cut" : "ask";
    for (const ingredient of affected) {
      const earlier = banned.ingredients.get(ingredient);
      banned.ingredients.set(ingredient, {
        level: stricterLevel(earlier?.level, level),
        policy: earlier?.policy === "cut" ? "cut" : policy,
      });
    }
  }
  return banned;
}

function proteinLevel(protein: Protein, banned: Banned): ExclusionLevel {
  const isAllergy = PROTEIN_INGREDIENTS[protein].some((item) => banned.ingredients.get(item)?.level === "allergy");
  return isAllergy ? "allergy" : "dislike";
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
function certainReasons(menu: MenuItem, exclusions: Exclusion[], banned: Banned, edible: Protein[]): CutReason[] {
  const reason = (hazard: Hazard, level: ExclusionLevel): CutReason => ({ hazard, level, certain: true });
  const contained = menu.contains.flatMap((item) => {
    const ban = banned.ingredients.get(item);
    return ban ? [reason(item, ban.level)] : [];
  });
  const tagged = menu.customContains.flatMap((id) => {
    const level = banned.customIds.get(id);
    return level ? [reason(`custom:${id}`, level)] : [];
  });
  const proteins = edible.length > 0
    ? []
    : menu.proteinOptions.map((protein) => reason(`protein:${protein}`, proteinLevel(protein, banned)));
  const unverified = menu.ingredientsKnown ? [] : unverifiedHazards(exclusions).map((hazard) => reason(hazard, "allergy"));
  return [...contained, ...tagged, ...proteins, ...unverified];
}

// การยืนยันใช้ได้กับเรื่องเดียวกันที่ไม่ร้ายแรงกว่าตอนยืนยัน
// เปลี่ยนจากไม่ชอบเป็นแพ้ หรือจากอาจมีเป็นมีแน่ ต้องยืนยันใหม่
export function coversReason(confirmed: CutReason, reason: CutReason): boolean {
  return (
    confirmed.hazard === reason.hazard &&
    (confirmed.level === "allergy" || reason.level === "dislike") &&
    (confirmed.certain || !reason.certain)
  );
}

export function applyExclusions(menu: MenuItem, exclusions: Exclusion[]): ExclusionResult {
  const banned = collectBanned(exclusions);
  const isBanned = (ingredients: Ingredient[]) => ingredients.some((item) => banned.ingredients.has(item));

  const edible = menu.proteinOptions.filter((protein) => !isBanned(PROTEIN_INGREDIENTS[protein]));
  const certain = certainReasons(menu, exclusions, banned, edible);
  const toAsk = menu.mayContain.filter((item) => banned.ingredients.has(item) && !menu.contains.includes(item));
  const cutting = [
    ...certain,
    ...toAsk.flatMap((hazard): CutReason[] => {
      const ban = banned.ingredients.get(hazard);
      return ban?.policy === "cut" ? [{ hazard, level: ban.level, certain: false }] : [];
    }),
  ];
  const reasons = cutting.filter((reason) => !menu.confirmedSafe.some((confirmed) => coversReason(confirmed, reason)));
  if (reasons.length > 0) return { status: "cut", reasons };

  // ไม่เหลือเนื้อที่กินได้แต่ผ่านมาถึงตรงนี้ แปลว่าผู้ใช้ยืนยันเนื้อทุกตัวเลือกแล้ว
  const proteins = edible.length > 0 ? edible : menu.proteinOptions;
  const addOns = menu.addOns.filter((addOn) => !isBanned(addOn.contains));
  const warnings: Warning[] = [
    ...toAsk.map((hazard): Warning => ({ kind: "ask", hazard })),
    ...certain.map(({ hazard }): Warning => ({ kind: "confirmed", hazard })),
  ];
  return { status: "ok", candidate: { menu, proteins, spices: menu.spiceOptions, addOns, warnings } };
}
