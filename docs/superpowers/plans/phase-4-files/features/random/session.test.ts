// src/features/random/session.test.ts
import { describe, expect, test } from "vitest";
import type { Snapshot } from "../../data/snapshot";
import { DEFAULT_SETTINGS } from "../../data/db";
import { NO_FILTERS } from "../../domain/pick";
import { allergy, makeMenu, seededRng } from "../../domain/testFixtures";
import type { MenuItem, Settings } from "../../domain/types";
import { activeSession, currentMenu, forgetMeal, newSession, poolOf, restart, setFilters, setScope, spinSession, type ScopeChoice } from "./session";

const NOW = new Date(2026, 0, 15, 12).getTime();
const menus = ["a", "b", "c", "d", "e"].map((id) => makeMenu({ id, name: id }));
const snapshot = (settings: Partial<Settings> = {}, rest: Partial<Snapshot> = {}): Snapshot => ({
  menus, collections: [{ id: "c1", name: "ชุดหนึ่ง", menuIds: ["b", "c"] }], history: [], customNames: {},
  settings: { ...DEFAULT_SETTINGS, ...settings }, ...rest,
});
const spun = (from = newSession(), data = snapshot()) => spinSession(from, data, seededRng(1), NOW);
const ids = (scope: ScopeChoice, data = snapshot()) =>
  poolOf(setScope(newSession(), scope), data, NOW).matched.map(({ menu }) => menu.id);

describe("ขอบเขต", () => {
  test("ทุกเมนู ชุด และเลือกเอง", () => {
    expect(ids({ kind: "all" })).toEqual(["a", "b", "c", "d", "e"]);
    expect(ids({ kind: "collection", id: "c1" })).toEqual(["b", "c"]);
    expect(ids({ kind: "picked" }, snapshot({ pickedMenuIds: ["d"] }))).toEqual(["d"]);
  });
  test("ชุดที่ถูกลบไปแล้วไม่กลายเป็นทุกเมนู", () => {
    expect(ids({ kind: "collection", id: "gone" })).toEqual([]);
  });
});

describe("รอบ", () => {
  test("ขอใหม่ 3 ครั้งได้เมนูไม่ซ้ำ แล้วครั้งที่ 4 ผลคงเดิม", () => {
    const rng = seededRng(7);
    const steps = [newSession()];
    for (let i = 0; i < 5; i++) steps.push(spinSession(steps.at(-1)!, snapshot(), rng, NOW));
    expect(new Set(steps[4]!.round.shownMenuIds).size).toBe(4);
    expect(steps[4]!.round.rerollsLeft).toBe(0);
    expect(steps[5]).toEqual(steps[4]);
  });
  test("เปลี่ยนขอบเขตหรือตัวกรองแล้วล้างผลและได้สิทธิ์ขอใหม่คืน", () => {
    const filters = { ...NO_FILTERS, spices: [0 as const] };
    for (const changed of [setScope(spun(), { kind: "picked" }), setFilters(spun(), filters)]) {
      expect(changed.round).toEqual({ shownMenuIds: [], current: null, rerollsLeft: 3 });
    }
    expect(setFilters(spun(), filters).filters).toEqual(filters);
  });
  test("เริ่มใหม่แล้วขอบเขตและตัวกรองยังอยู่", () => {
    const filters = { ...NO_FILTERS, spices: [0 as const] };
    const before = spun(setFilters(setScope(newSession(), { kind: "collection", id: "c1" }), filters));
    expect(before.round.current).not.toBeNull();
    expect(restart({ ...before, mealId: "h" })).toMatchObject({
      scope: { kind: "collection", id: "c1" }, filters, mealId: null, restRelaxed: false, round: { current: null, shownMenuIds: [] },
    });
  });
  test("รายการไม่กินเปลี่ยนกลางรอบ ผลเดิมใช้ไม่ได้และการสุ่มครั้งถัดไปนับเป็นครั้งแรก", () => {
    const changed = snapshot({ exclusions: [allergy("peanut")] });
    expect(activeSession(spun(), changed).round.current).toBeNull();
    expect(spun(spun(), changed).round).toMatchObject({ rerollsLeft: 3 });
    expect(spun(spun(), changed).round.shownMenuIds).toHaveLength(1);
  });
  test("สมาชิกของชุดหรือเมนูที่ติ๊กเปลี่ยนกลางรอบ เริ่มรอบใหม่", () => {
    const fromSet = spun(setScope(newSession(), { kind: "collection", id: "c1" }));
    const edited = snapshot({}, { collections: [{ id: "c1", name: "ชุดหนึ่ง", menuIds: ["b", "c", "d"] }] });
    expect(activeSession(fromSet, edited).round.current).toBeNull();
    const fromPicked = spun(setScope(newSession(), { kind: "picked" }), snapshot({ pickedMenuIds: ["a"] }));
    expect(activeSession(fromPicked, snapshot({ pickedMenuIds: ["a", "b"] })).round.current).toBeNull();
  });
  test("เมนูในผลถูกซ่อนหรือลบ เริ่มรอบใหม่", () => {
    const session = spun();
    const id = currentMenu(session, snapshot())!.id;
    const hidden = menus.map((menu) => (menu.id === id ? { ...menu, hidden: true } : menu));
    expect(activeSession(session, snapshot({}, { menus: hidden })).round.current).toBeNull();
    expect(activeSession(session, snapshot({}, { menus: menus.filter((menu) => menu.id !== id) })).round.current).toBeNull();
  });
  test("แก้ส่วนผสมหรือตัวเลือกของเมนูในผล เริ่มรอบใหม่ แต่แก้เมนูอื่นหรือกดหัวใจไม่ล้าง", () => {
    const session = spun();
    const id = currentMenu(session, snapshot())!.id;
    const edit = (changes: Partial<MenuItem>, own = true) =>
      activeSession(session, snapshot({}, { menus: menus.map((menu) => ((menu.id === id) === own ? { ...menu, ...changes } : menu)) }));
    expect(edit({ mayContain: ["peanut"] }).round.current).toBeNull();
    expect(edit({ spiceOptions: [3] }).round.current).toBeNull();
    expect(edit({ mayContain: ["peanut"] }, false)).toBe(session);
    expect(edit({ favorite: true })).toBe(session);
  });
  test("ลบมื้อที่เพิ่งบันทึก ผลเดิมกลับไปให้เลือกใหม่ ลบมื้ออื่นไม่กระทบ", () => {
    const accepted = { ...spun(), mealId: "h" };
    expect(forgetMeal(accepted, "other")).toBe(accepted);
    expect(forgetMeal(accepted, "h")).toEqual({ ...accepted, mealId: null });
  });
  test("ประวัติ สี และชื่อชุดที่เปลี่ยน ไม่ล้างผล", () => {
    const session = spun();
    const history = [{ id: "h", menuId: "a", eatenAt: NOW, label: "a" }];
    expect(activeSession(session, snapshot({ theme: "tea" }, { history }))).toBe(session);
  });
  test("กดเอาอันนี้แล้ว การสุ่มซ้ำไม่เปลี่ยนผลจนกว่าจะเริ่มใหม่", () => {
    const accepted = { ...spun(), mealId: "h" };
    expect(spun(accepted)).toBe(accepted);
    expect(spun(restart(accepted)).round.current).not.toBeNull();
  });
  test("สุ่มไม่ได้ ผลและสิทธิ์ขอใหม่คงเดิม", () => {
    const only = snapshot({}, { menus: menus.slice(0, 1) });
    const first = spun(newSession(), only);
    expect(spun(first, only)).toBe(first);
    expect(poolOf(first, only, NOW).fresh).toEqual([]);
  });
  test("ผ่อนช่วงพักเฉพาะเมื่อทุกเมนูพักอยู่", () => {
    const history = menus.map(({ id }) => ({ id, menuId: id, eatenAt: NOW, label: id }));
    expect(spun(newSession(), snapshot({}, { history })).restRelaxed).toBe(true);
    expect(spun(newSession(), snapshot({}, { history: history.slice(1) })).restRelaxed).toBe(false);
  });
});
