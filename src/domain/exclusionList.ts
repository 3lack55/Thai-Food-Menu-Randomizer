import type { Exclusion, ExclusionLevel, Ingredient } from "./types";

export type ExclusionTarget = Exclusion["target"];

export const SHELLFISH: Ingredient[] = ["shrimp", "crab", "mollusc", "squid"];

const targetKey = (target: ExclusionTarget) =>
  target.kind === "builtin" ? `builtin:${target.ingredient}` : `custom:${target.customId}`;
const sameTarget = (a: ExclusionTarget, b: ExclusionTarget) => targetKey(a) === targetKey(b);

export function findExclusion(exclusions: Exclusion[], target: ExclusionTarget): Exclusion | undefined {
  return exclusions.find((exclusion) => sameTarget(exclusion.target, target));
}

// level เป็น null คือเอาออก
export function setLevel(exclusions: Exclusion[], targets: ExclusionTarget[], level: ExclusionLevel | null): Exclusion[] {
  const targeted = (exclusion: Exclusion) => targets.some((target) => sameTarget(target, exclusion.target));
  if (level === null) return exclusions.filter((exclusion) => !targeted(exclusion));
  // เริ่มที่ค่าที่ปลอดภัยที่สุดเสมอ ค่าที่ผ่อนไว้ครั้งก่อนต้องไม่กลับมาเอง
  const fresh = (target: ExclusionTarget): Exclusion => ({ target, level, allowedSeasonings: [], onMayContain: "cut" });
  return [
    ...exclusions.map((exclusion) =>
      targeted(exclusion) && exclusion.level !== level ? fresh(exclusion.target) : exclusion,
    ),
    ...targets.filter((target) => !findExclusion(exclusions, target)).map(fresh),
  ];
}

export function updateExclusion(
  exclusions: Exclusion[],
  target: ExclusionTarget,
  changes: Partial<Pick<Exclusion, "allowedSeasonings" | "onMayContain">>,
): Exclusion[] {
  return exclusions.map((exclusion) => (sameTarget(exclusion.target, target) ? { ...exclusion, ...changes } : exclusion));
}
