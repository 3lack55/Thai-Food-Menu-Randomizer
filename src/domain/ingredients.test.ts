import { expect, test } from "vitest";
import { applyExclusions } from "./exclusions";
import { makeMenu } from "./testFixtures";
import type { Ingredient, Protein } from "./types";

test.each<[Protein, Ingredient]>([
  ["pork", "pork"], ["crispy_pork", "pork"], ["chicken", "chicken"], ["beef", "beef"], ["duck", "duck"],
  ["fish", "fish"], ["shrimp", "shrimp"], ["squid", "squid"], ["tofu", "soy"], ["egg", "egg"],
])("ตัวเลือกเนื้อ %s ถูกตัดเมื่อไม่กิน %s", (protein, ingredient) => {
  const menu = makeMenu({ proteinOptions: [protein, "none"] });
  const result = applyExclusions(menu, [
    { target: { kind: "builtin", ingredient }, level: "dislike", allowedSeasonings: [] },
  ]);
  expect(result).toMatchObject({ status: "ok", candidate: { proteins: ["none"] } });
});
