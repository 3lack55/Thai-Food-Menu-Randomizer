// src/domain/round.test.ts
import { expect, test } from "vitest";
import { canReroll, newRound, spin } from "./round";
import { makeInput, makeMenu, seededRng } from "./testFixtures";

const NOW = new Date(2026, 11, 24, 12).getTime();
const input = (count: number) =>
  makeInput({ menus: Array.from({ length: count }, (_, i) => makeMenu({ id: `m${i}` })) });

test("สุ่มครั้งแรกบวกขอใหม่ 3 ครั้ง ไม่มีเมนูซ้ำ แล้วขอต่อไม่ได้", () => {
  const rng = seededRng(7);
  let round = newRound();
  expect(canReroll(round)).toBe(false);
  for (const left of [3, 2, 1, 0]) {
    round = spin(round, input(10), rng, NOW).round;
    expect(round.rerollsLeft).toBe(left);
  }
  expect(new Set(round.shownMenuIds).size).toBe(4);
  expect(canReroll(round)).toBe(false);
  expect(spin(round, input(10), rng, NOW)).toEqual({ round, outcome: null });
});

test("ไม่มีเมนูอื่นแล้ว คงผลเดิมและไม่เสียสิทธิ์ขอใหม่", () => {
  const rng = seededRng(7);
  const first = spin(newRound(), input(1), rng, NOW).round;
  const second = spin(first, input(1), rng, NOW);
  expect(second.outcome).toEqual({ kind: "empty", reason: "shown" });
  expect(second.round).toEqual(first);
  expect(first.current?.menuId).toBe("m0");
});

test("สุ่มครั้งแรกไม่ได้ผล ยังเป็นรอบว่าง", () => {
  expect(spin(newRound(), input(0), seededRng(7), NOW)).toEqual({
    round: newRound(), outcome: { kind: "empty", reason: "scope" },
  });
});
