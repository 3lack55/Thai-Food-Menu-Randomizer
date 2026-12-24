import type { Snapshot } from "../../data/snapshot";
import { buildPool, NO_FILTERS, type Filters, type PickInput, type Pool, type Scope } from "../../domain/pick";
import { newRound, spin, type Round } from "../../domain/round";
import type { MenuItem, Rng } from "../../domain/types";

export type ScopeChoice = { kind: "all" } | { kind: "collection"; id: string } | { kind: "picked" };
export type Session = {
  scope: ScopeChoice;
  filters: Filters;
  round: Round;
  conditions: string; // เงื่อนไขตอนสุ่มผลที่แสดงอยู่
  restRelaxed: boolean;
  accepted: boolean;
};

export function newSession(): Session {
  return { scope: { kind: "all" }, filters: NO_FILTERS, round: newRound(), conditions: "", restRelaxed: false, accepted: false };
}

// เริ่มรอบใหม่โดยคงขอบเขตและตัวกรองไว้
export function restart(session: Session): Session {
  return { ...newSession(), scope: session.scope, filters: session.filters };
}

export function setScope(session: Session, scope: ScopeChoice): Session {
  return restart({ ...session, scope });
}

export function setFilters(session: Session, filters: Filters): Session {
  return restart({ ...session, filters });
}

function resolveScope(scope: ScopeChoice, { collections, settings }: Snapshot): Scope {
  if (scope.kind === "all") return { kind: "all" };
  if (scope.kind === "picked") return { kind: "ids", menuIds: settings.pickedMenuIds };
  // ชุดที่ถูกลบแล้วต้องเป็นขอบเขตว่าง ถ้ากลายเป็นทุกเมนูผู้ใช้จะได้เมนูนอกชุดโดยไม่รู้ตัว
  return { kind: "ids", menuIds: collections.find(({ id }) => id === scope.id)?.menuIds ?? [] };
}

function pickInput(session: Session, snapshot: Snapshot): Omit<PickInput, "shownMenuIds"> {
  const { menus, history, settings } = snapshot;
  return {
    menus,
    scope: resolveScope(session.scope, snapshot),
    exclusions: settings.exclusions,
    filters: session.filters,
    history,
    restDays: settings.restDays,
  };
}

// ไม่รวมประวัติกับสี เพราะการกด "เอาอันนี้" หรือเปลี่ยนสีต้องไม่ล้างผล
function conditionsOf(session: Session, snapshot: Snapshot): string {
  const { scope, exclusions, filters } = pickInput(session, snapshot);
  return JSON.stringify([scope, exclusions, filters]);
}

export function currentMenu(session: Session, snapshot: Snapshot): MenuItem | null {
  return snapshot.menus.find(({ id }) => id === session.round.current?.menuId) ?? null;
}

// ตรวจผลตอนใช้แทนการสั่งล้างจากทุกจุดที่แก้ข้อมูล จุดที่เพิ่มภายหลังจึงลืมล้างไม่ได้
export function activeSession(session: Session, snapshot: Snapshot): Session {
  if (session.round.current === null) return session;
  const menu = currentMenu(session, snapshot);
  const stillValid = menu !== null && !menu.hidden && session.conditions === conditionsOf(session, snapshot);
  return stillValid ? session : restart(session);
}

export function poolOf(session: Session, snapshot: Snapshot, now: number): Pool {
  return buildPool({ ...pickInput(session, snapshot), shownMenuIds: session.round.shownMenuIds }, now);
}

export function spinSession(previous: Session, snapshot: Snapshot, rng: Rng, now: number): Session {
  const session = activeSession(previous, snapshot);
  if (session.accepted) return session;
  const { round, outcome } = spin(session.round, pickInput(session, snapshot), rng, now);
  if (outcome?.kind !== "picked") return session;
  return { ...session, round, conditions: conditionsOf(session, snapshot), restRelaxed: outcome.restRelaxed };
}
