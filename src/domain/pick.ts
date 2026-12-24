import { applyExclusions } from "./exclusions";
import { isResting, type MealRecord } from "./rest";
import type { Candidate, Category, Exclusion, MenuItem, Price, Protein, Source, SpiceLevel } from "./types";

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
export type Pool = {
  matched: Candidate[]; // หลังข้อ 3 ใช้แสดงจำนวนเมนูที่เข้าเงื่อนไข
  fresh: Candidate[]; // หลังข้อ 4
  available: Candidate[]; // หลังข้อ 5
  restingCount: number; // จำนวนใน matched ที่พักอยู่
  unverifiedCut: number; // จำนวนที่ได้สถานะ unverified
  emptyReason: EmptyReason | null; // ขั้นแรกที่หมด, null รวมกรณีหมดเพราะช่วงพัก
};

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
  const checked = scoped.map((menu) => applyExclusions(menu, input.exclusions));
  const allowed = checked.flatMap((result) => (result.status === "ok" ? [result.candidate] : []));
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
    unverifiedCut: checked.filter((result) => result.status === "unverified").length,
    emptyReason: stages.find(([, remaining]) => remaining.length === 0)?.[0] ?? null,
  };
}
