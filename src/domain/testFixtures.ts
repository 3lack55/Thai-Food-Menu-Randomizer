import { NO_FILTERS, type PickInput } from "./pick";
import type { CutReason, Exclusion, Hazard, Ingredient, MenuItem, Rng } from "./types";

export function makeMenu(overrides: Partial<MenuItem> = {}): MenuItem {
  return {
    id: "menu",
    name: "เมนูทดสอบ",
    category: "rice",
    proteinOptions: ["none"],
    spiceOptions: [0],
    addOns: [],
    contains: [],
    mayContain: [],
    customContains: [],
    confirmedSafe: [],
    ingredientsKnown: true,
    price: 1,
    sources: ["cook", "buy"],
    origin: "seed",
    editedFields: [],
    favorite: false,
    hidden: false,
    ...overrides,
  };
}

export function allergy(ingredient: Ingredient, overrides: Partial<Exclusion> = {}): Exclusion {
  return { target: { kind: "builtin", ingredient }, level: "allergy", allowedSeasonings: [], onMayContain: "cut", ...overrides };
}

export function dislike(ingredient: Ingredient): Exclusion {
  return allergy(ingredient, { level: "dislike" });
}

// ค่าเริ่มต้นคือการยืนยันที่ครอบคลุมที่สุด: แพ้และมีแน่
export function reason(hazard: Hazard, overrides: Partial<CutReason> = {}): CutReason {
  return { hazard, level: "allergy", certain: true, ...overrides };
}

// mulberry32
export function seededRng(seed: number): Rng {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeInput(overrides: Partial<PickInput> = {}): PickInput {
  return {
    menus: [],
    scope: { kind: "all" },
    exclusions: [],
    filters: NO_FILTERS,
    history: [],
    restDays: 3,
    shownMenuIds: [],
    ...overrides,
  };
}
