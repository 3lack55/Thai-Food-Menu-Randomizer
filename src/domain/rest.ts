import type { HistoryEntry } from "./types";

export type MealRecord = Pick<HistoryEntry, "menuId" | "eatenAt">;

const MS_PER_DAY = 86_400_000;

// เลขวันตามปฏิทินของเครื่อง แปลงผ่าน UTC เพื่อไม่ให้การปรับเวลาฤดูร้อนทำให้วันคลาด
function dayNumber(time: number): number {
  const date = new Date(time);
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY;
}

export function lastEatenAt(menuId: string, history: MealRecord[], now: number): number | null {
  const today = dayNumber(now);
  const times = history
    .filter((record) => record.menuId === menuId && dayNumber(record.eatenAt) <= today)
    .map((record) => record.eatenAt);
  return times.length > 0 ? Math.max(...times) : null;
}

export function isResting(menuId: string, history: MealRecord[], restDays: number, now: number): boolean {
  const last = lastEatenAt(menuId, history, now);
  if (restDays <= 0 || last === null) return false;
  return dayNumber(now) - dayNumber(last) <= restDays;
}
