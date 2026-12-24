// src/App.test.tsx
import "fake-indexeddb/auto";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { App } from "./App";
import { AppDatabase, DEFAULT_SETTINGS } from "./data/db";
import { makeMenu } from "./domain/testFixtures";
import type { Collection, CustomIngredient, HistoryEntry, MenuItem, Settings } from "./domain/types";

const NOW = new Date(2026, 0, 15, 12).getTime();
type Data = {
  menus?: MenuItem[]; settings?: Partial<Settings>; collections?: Collection[];
  history?: HistoryEntry[]; customIngredients?: CustomIngredient[];
};
let db: AppDatabase;

async function open({ menus = [], settings = {}, collections = [], history = [], customIngredients = [] }: Data) {
  db = new AppDatabase(`app-${crypto.randomUUID()}`);
  await db.menus.bulkAdd(menus);
  await db.collections.bulkAdd(collections);
  await db.history.bulkAdd(history);
  await db.customIngredients.bulkAdd(customIngredients);
  await db.settings.add({ ...DEFAULT_SETTINGS, ...settings, key: "settings" });
  // rng เป็น 0 เสมอ: ได้เมนูแรกที่เหลือ ตัวเลือกแรก และของเพิ่มอย่างแรก
  render(<StrictMode><App db={db} rng={() => 0} now={() => NOW} /></StrictMode>);
  await screen.findByRole("heading", { name: "วันนี้กินอะไรดี" });
  return userEvent.setup();
}
afterEach(async () => {
  vi.restoreAllMocks();
  await db.delete();
});

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const named = (...names: string[]) => names.map((name) => makeMenu({ id: `id-${name}`, name }));

test("เลือกสีแล้วเปลี่ยนทันทีและจำไว้", async () => {
  const user = await open({ menus: named("ก") });
  expect(document.documentElement.dataset.theme).toBe("pandan");
  await user.click(button("ตั้งค่า"));
  expect(screen.getAllByRole("radio")).toHaveLength(4);
  await user.click(screen.getByRole("radio", { name: "เผือก" }));
  await waitFor(() => expect(document.documentElement.dataset.theme).toBe("taro"));
  expect((await db.settings.get("settings"))?.theme).toBe("taro");
});
