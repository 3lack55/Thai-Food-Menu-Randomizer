import "fake-indexeddb/auto";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { expect } from "vitest";
import { App } from "../App";
import { AppDatabase, DEFAULT_SETTINGS } from "../data/db";
import { makeMenu } from "../domain/testFixtures";
import type { Collection, CustomIngredient, HistoryEntry, MenuItem, Settings } from "../domain/types";

export const NOW = new Date(2026, 0, 15, 12).getTime();
export type Data = {
  menus?: MenuItem[]; settings?: Partial<Settings>; collections?: Collection[];
  history?: HistoryEntry[]; customIngredients?: CustomIngredient[]; rng?: () => number;
};

// ผ่านหน้าถามครั้งแรกแล้ว เว้นแต่ส่ง onboarded: false
export async function openApp({ menus = [], settings = {}, collections = [], history = [], customIngredients = [], rng = () => 0 }: Data) {
  const db = new AppDatabase(`app-${crypto.randomUUID()}`);
  await db.menus.bulkAdd(menus);
  await db.collections.bulkAdd(collections);
  await db.history.bulkAdd(history);
  await db.customIngredients.bulkAdd(customIngredients);
  await db.settings.add({ ...DEFAULT_SETTINGS, onboarded: true, ...settings, key: "settings" });
  // rng เป็น 0 เสมอ: ได้เมนูแรกที่เหลือ ตัวเลือกแรก และของเพิ่มอย่างแรก
  render(<StrictMode><App db={db} rng={rng} now={() => NOW} /></StrictMode>);
  await screen.findByRole("heading", { level: 1 });
  return { db, user: userEvent.setup() };
}

export const button = (name: string | RegExp) => screen.getByRole("button", { name });
export const noButton = (name: string | RegExp) => expect(screen.queryByRole("button", { name })).toBeNull();
export const title = () => screen.getByRole("heading", { level: 1 }).textContent;
export const named = (...names: string[]) => names.map((name) => makeMenu({ id: `id-${name}`, name }));
