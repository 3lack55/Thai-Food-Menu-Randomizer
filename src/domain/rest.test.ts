// src/domain/rest.test.ts
import { expect, test } from "vitest";
import { isResting, lastEatenAt } from "./rest";

const at = (day: number, hour = 12, minute = 0) => new Date(2026, 11, day, hour, minute).getTime();
const eaten = (...times: number[]) => times.map((eatenAt) => ({ menuId: "a", eatenAt }));

test("กินวันจันทร์ พัก 3 วัน กลับมาวันศุกร์ นับตามวันปฏิทิน", () => {
  const history = eaten(at(21, 23, 50));
  expect(isResting("a", history, 3, at(21, 23, 55))).toBe(true);
  expect(isResting("a", history, 3, at(24, 23, 59))).toBe(true);
  expect(isResting("a", history, 3, at(25, 0, 1))).toBe(false);
});

test("restDays เป็น 0 คือปิด แม้เพิ่งกินวันนี้", () => {
  expect(isResting("a", eaten(at(21)), 0, at(21, 13))).toBe(false);
});

test("ใช้ครั้งล่าสุดของเมนูนั้น ไม่ขึ้นกับลำดับประวัติ", () => {
  const history = [...eaten(at(20), at(10)), { menuId: "b", eatenAt: at(22) }];
  expect(lastEatenAt("a", history, at(22))).toBe(at(20));
  expect(lastEatenAt("c", history, at(22))).toBeNull();
  expect(isResting("c", history, 3, at(22))).toBe(false);
});

test("ข้ามประวัติที่เป็นวันในอนาคต", () => {
  const history = eaten(at(10), new Date(2030, 0, 1).getTime());
  expect(lastEatenAt("a", history, at(24))).toBe(at(10));
  expect(isResting("a", history, 3, at(24))).toBe(false);
});
