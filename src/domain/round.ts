import { pick, type PickInput, type PickOutcome, type PickResult } from "./pick";
import type { Rng } from "./types";

export const MAX_REROLLS = 3;
export type Round = { shownMenuIds: string[]; current: PickResult | null; rerollsLeft: number };

export function newRound(): Round {
  return { shownMenuIds: [], current: null, rerollsLeft: MAX_REROLLS };
}

export function canReroll(round: Round): boolean {
  return round.current !== null && round.rerollsLeft > 0;
}

// outcome เป็น null เมื่อขอใหม่ครบแล้ว และ round ที่คืนต้องเป็นค่าเดิม
export function spin(
  round: Round,
  input: Omit<PickInput, "shownMenuIds">,
  rng: Rng,
  now: number,
): { round: Round; outcome: PickOutcome | null } {
  const isReroll = round.current !== null;
  if (isReroll && !canReroll(round)) return { round, outcome: null };

  const outcome = pick({ ...input, shownMenuIds: round.shownMenuIds }, rng, now);
  // สุ่มไม่ได้ผล ไม่เสียสิทธิ์ขอใหม่
  if (outcome.kind === "empty") return { round, outcome };

  return {
    round: {
      shownMenuIds: [...round.shownMenuIds, outcome.result.menuId],
      current: outcome.result,
      rerollsLeft: isReroll ? round.rerollsLeft - 1 : round.rerollsLeft,
    },
    outcome,
  };
}
