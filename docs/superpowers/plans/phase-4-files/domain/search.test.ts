// src/domain/search.test.ts
import { expect, test } from "vitest";
import { searchKey, similarIngredients } from "./search";

test("ช่องว่าง ตัวพิมพ์ และสระอำที่พิมพ์ต่างกัน เทียบกันได้", () => {
  expect(searchKey(" ข้าว  ผัด ")).toBe(searchKey("ข้าวผัด"));
  expect(searchKey("ส้มต\u0E4D\u0E32")).toBe(searchKey("ส้มต\u0E33"));
  expect(searchKey("MAMA")).toBe(searchKey("mama"));
});
test.each([
  ["กุ้ง", "shrimp", ["shrimp"]],
  [" นม ", "milk", ["milk"]],
  ["ถั่ว", null, ["peanut", "tree_nut", "soy"]],
  ["กุ้งแห้ง", null, ["shrimp"]],
  ["ผักชี", null, []],
  ["  ", null, []],
])("พิมพ์ %s แล้วบอกของในรายการที่ใกล้กัน", (name, exact, similar) => {
  expect(similarIngredients(name)).toEqual({ exact, similar });
});
