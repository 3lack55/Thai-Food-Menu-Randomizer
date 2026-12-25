// src/domain/shake.test.ts
import { describe, expect, test } from "vitest";
import { createDragDetector, createShakeDetector } from "./shake";

type Axis = "x" | "y" | "z";
// แกว่งไปมาตามแกนเดียว ขณะถือเครื่องเอียง คืนเวลาที่จับได้ หรือ null
function shake({ amplitude, hz, ms = 2000, every = 16, axis = "x" as Axis }: { amplitude: number; hz: number; ms?: number; every?: number; axis?: Axis }) {
  const detect = createShakeDetector();
  for (let at = 0; at <= ms; at += every) {
    const still = { x: 0.5, y: 5, z: 8.4 };
    if (detect({ ...still, [axis]: still[axis] + amplitude * Math.sin((2 * Math.PI * hz * at) / 1000), at })) return at;
  }
  return null;
}

describe("เขย่าเครื่อง", () => {
  test.each([
    { amplitude: 18, hz: 3 }, { amplitude: 18, hz: 5 }, { amplitude: 30, hz: 4, axis: "z" as const },
    { amplitude: 20, hz: 4, axis: "y" as const }, { amplitude: 20, hz: 4, every: 50 },
  ])("เขย่าจริงจับได้ภายใน 1 วินาที %o", (motion) => {
    const at = shake(motion);
    expect(at).toBeGreaterThan(200); // จังหวะแรกยังไม่นับ
    expect(at).toBeLessThan(1000);
  });
  test.each([
    { amplitude: 0, hz: 1 }, { amplitude: 6, hz: 2 }, { amplitude: 9, hz: 4 }, // วางนิ่ง เดิน ขยับมือเบา ๆ
    { amplitude: 18, hz: 0.7 }, // แกว่งแขนช้า ๆ จังหวะห่างเกินไป
  ])("ไม่ใช่การเขย่า ไม่นับ %o", (motion) => {
    expect(shake(motion)).toBeNull();
  });
  test("พลิกเครื่อง 180 องศา หรือวางกระแทกครั้งเดียว ไม่นับ", () => {
    const flip = createShakeDetector();
    const drop = createShakeDetector();
    for (let at = 0; at <= 1500; at += 16) {
      const angle = Math.PI * Math.min(1, at / 300);
      expect(flip({ x: 0, y: 9.8 * Math.sin(angle), z: 9.8 * Math.cos(angle), at })).toBe(false);
      expect(drop({ x: 0, y: 0, z: at > 500 && at < 580 ? 45 : 9.8, at })).toBe(false);
    }
  });
  test("กระแทกหลายครั้งแต่ห่างกัน ไม่นับ", () => {
    const detect = createShakeDetector();
    for (let at = 0; at <= 8000; at += 16) {
      const bump = at % 800 < 48 ? (Math.floor(at / 800) % 2 ? 25 : -25) : 0;
      expect(detect({ x: bump, y: 0, z: 9.8, at })).toBe(false);
    }
  });
  test("คว่ำเครื่องแล้วค่อยเขย่า ก็จับได้", () => {
    const detect = createShakeDetector();
    let hits = 0;
    for (let at = 0; at <= 4000; at += 16) {
      const swing = at > 2500 ? 18 * Math.sin((2 * Math.PI * 4 * at) / 1000) : 0;
      if (detect({ x: 0, y: 0, z: (at < 500 ? 9.8 : -9.8) + swing, at })) hits += 1;
    }
    expect(hits).toBeGreaterThan(0);
  });
  test("จับได้หนึ่งครั้งแล้วเริ่มนับใหม่", () => {
    const detect = createShakeDetector();
    const hits: number[] = [];
    for (let at = 0; at <= 1100; at += 16) if (detect({ x: 20 * Math.sin((2 * Math.PI * 4 * at) / 1000), y: 0, z: 9.8, at })) hits.push(at);
    expect(hits).toHaveLength(2);
    expect(hits[1]! - hits[0]!).toBeGreaterThan(300);
  });
});

describe("ลากกระบอก", () => {
  const drag = (points: [number, number][]) => {
    const detect = createDragDetector(100, 100);
    return points.map(([x, y]) => detect(100 + x, 100 + y));
  };
  test("ลากกลับไปมา 4 จังหวะ ทั้งแนวนอนและแนวตั้ง", () => {
    expect(drag([[40, 0], [0, 0], [40, 0], [0, 0]])).toEqual([false, false, false, true]);
    expect(drag([[0, -40], [0, 0], [0, -40], [0, 0]])).toEqual([false, false, false, true]);
  });
  test("ลากไปทางเดียวไกลแค่ไหนก็นับจังหวะเดียว และจังหวะสั้นไม่นับ", () => {
    expect(drag([[50, 0], [150, 0], [250, 0], [350, 0], [450, 0]])).not.toContain(true);
    expect(drag(Array.from({ length: 20 }, (_, i): [number, number] => [i % 2 ? 0 : 30, 0]))).not.toContain(true);
  });
  test("วัดระยะจากจุดที่เปลี่ยนทิศ ไม่ใช่จากจุดเริ่ม", () => {
    expect(drag([[200, 0], [160, 0], [200, 0], [160, 0]])).toEqual([false, false, false, true]);
  });
});
