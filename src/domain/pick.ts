import { applyExclusions } from "./exclusions";
import { isResting, lastEatenAt, type MealRecord } from "./rest";
import type {
  AddOn, Candidate, Category, CutReason, Exclusion, MenuItem, Price, Protein, Rng, Source, SpiceLevel, Warning,
} from "./types";

export type Scope = { kind: "all" } | { kind: "ids"; menuIds: string[] };
export type Filters = {
  categories: Category[];
  proteins: Protein[];
  spices: SpiceLevel[];
  prices: Price[];
  sources: Source[];
};
export const NO_FILTERS: Filters = { categories: [], proteins: [], spices: [], prices: [], sources: [] };
export type PickInput = {
  menus: MenuItem[];
  scope: Scope;
  exclusions: Exclusion[];
  filters: Filters;
  history: MealRecord[];
  restDays: number;
  shownMenuIds: string[];
};
export type EmptyReason = "scope" | "exclusions" | "filters" | "shown";
export type CutMenu = { menu: MenuItem; reasons: CutReason[] };
export type Pool = {
  matched: Candidate[]; // หลังข้อ 3 ใช้แสดงจำนวนเมนูที่เข้าเงื่อนไข
  fresh: Candidate[]; // หลังข้อ 4
  available: Candidate[]; // หลังข้อ 5
  restingCount: number; // จำนวนใน matched ที่พักอยู่
  cut: CutMenu[]; // เมนูในขอบเขตที่ถูกตัดเพราะรายการไม่กิน พร้อมเหตุผล
  emptyReason: EmptyReason | null; // ขั้นแรกที่หมด, null รวมกรณีหมดเพราะช่วงพัก
};

export type PickResult = {
  menuId: string;
  protein: Protein | null;
  spice: SpiceLevel | null;
  addOn: AddOn | null;
  warnings: Warning[];
};
export type PickOutcome =
  | { kind: "picked"; result: PickResult; restRelaxed: boolean }
  | { kind: "empty"; reason: EmptyReason };

const FAVORITE_WEIGHT = 2;
const ADD_ON_CHANCE = 0.5;

function menusInScope(menus: MenuItem[], scope: Scope): MenuItem[] {
  const visible = menus.filter((menu) => !menu.hidden);
  if (scope.kind === "all") return visible;
  const wanted = new Set(scope.menuIds);
  return visible.filter((menu) => wanted.has(menu.id));
}

// ไม่เลือกเลยคือไม่จำกัด
function passes<T>(values: T[], selected: T[]): boolean {
  return selected.length === 0 || values.some((value) => selected.includes(value));
}

function narrow<T>(options: T[], selected: T[]): T[] {
  return selected.length === 0 ? options : options.filter((option) => selected.includes(option));
}

// คืน null เมื่อเมนูไม่ผ่านตัวกรอง
function applyFilters(candidate: Candidate, filters: Filters): Candidate | null {
  const { menu, proteins, spices } = candidate;
  const matches =
    passes([menu.category], filters.categories) &&
    passes(proteins, filters.proteins) &&
    passes(spices, filters.spices) &&
    passes(menu.price === null ? [] : [menu.price], filters.prices) &&
    passes(menu.sources, filters.sources);
  if (!matches) return null;
  return { ...candidate, proteins: narrow(proteins, filters.proteins), spices: narrow(spices, filters.spices) };
}

export function buildPool(input: PickInput, now: number): Pool {
  const scoped = menusInScope(input.menus, input.scope);
  const checked = scoped.map((menu) => ({ menu, result: applyExclusions(menu, input.exclusions) }));
  const allowed = checked.flatMap(({ result }) => (result.status === "ok" ? [result.candidate] : []));
  const cut = checked.flatMap(({ menu, result }) =>
    result.status === "cut" ? [{ menu, reasons: result.reasons }] : [],
  );
  const matched = allowed.flatMap((candidate) => applyFilters(candidate, input.filters) ?? []);

  const shown = new Set(input.shownMenuIds);
  const fresh = matched.filter(({ menu }) => !shown.has(menu.id));
  const resting = ({ menu }: Candidate) => isResting(menu.id, input.history, input.restDays, now);

  const stages = [
    ["scope", scoped],
    ["exclusions", allowed],
    ["filters", matched],
    ["shown", fresh],
  ] as const;

  return {
    matched,
    fresh,
    available: fresh.filter((candidate) => !resting(candidate)),
    restingCount: matched.filter(resting).length,
    cut,
    emptyReason: stages.find(([, remaining]) => remaining.length === 0)?.[0] ?? null,
  };
}

function randomItem<T>(items: T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)]!;
}

function optionalItem<T>(items: T[], rng: Rng): T | null {
  return items.length > 0 ? randomItem(items, rng) : null;
}

function weightedCandidate(candidates: Candidate[], rng: Rng): Candidate {
  const weightOf = ({ menu }: Candidate) => (menu.favorite ? FAVORITE_WEIGHT : 1);
  let remaining = rng() * candidates.reduce((total, candidate) => total + weightOf(candidate), 0);
  for (const candidate of candidates) {
    remaining -= weightOf(candidate);
    if (remaining < 0) return candidate;
  }
  return candidates.at(-1)!;
}

function longestUneaten(candidates: Candidate[], history: MealRecord[], now: number): Candidate[] {
  const eatenAt = ({ menu }: Candidate) => lastEatenAt(menu.id, history, now) ?? -Infinity;
  const oldest = Math.min(...candidates.map(eatenAt));
  return candidates.filter((candidate) => eatenAt(candidate) === oldest);
}

function pickOptions({ menu, proteins, spices, addOns, warnings }: Candidate, rng: Rng): PickResult {
  return {
    menuId: menu.id,
    protein: optionalItem(proteins, rng),
    spice: optionalItem(spices, rng),
    addOn: addOns.length > 0 && rng() < ADD_ON_CHANCE ? randomItem(addOns, rng) : null,
    warnings,
  };
}

export function pick(input: PickInput, rng: Rng, now: number): PickOutcome {
  const pool = buildPool(input, now);
  if (pool.emptyReason) return { kind: "empty", reason: pool.emptyReason };

  // ทุกเมนูที่เหลือพักอยู่ จึงผ่อนเฉพาะช่วงพัก
  const restRelaxed = pool.available.length === 0;
  const chosen = restRelaxed
    ? randomItem(longestUneaten(pool.fresh, input.history, now), rng)
    : weightedCandidate(pool.available, rng);
  return { kind: "picked", result: pickOptions(chosen, rng), restRelaxed };
}
