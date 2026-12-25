// src/domain/shake.test.ts
import { describe, expect, test } from "vitest";
import { createDragMeter, createShakeMeter, DRAG_FULL, SHAKE_FULL, SHAKE_PAUSE, SHAKE_START } from "./shake";

type Axis = "x" | "y" | "z";
type Meter = ReturnType<typeof createShakeMeter>;
// แกว่งไปมาตามแกนเดียว ขณะถือเครื่องเอียง คืนเวลาที่นับถึง target หรือ null
function shake({ amplitude, hz, ms = 6000, every = 16, axis = "x" as Axis, target = SHAKE_START }: { amplitude: number; hz: number; ms?: number; every?: number; axis?: Axis; target?: number }) {
  const meter = createShakeMeter();
  for (let at = 0; at <= ms; at += every) {
    const still = { x: 0.5, y: 5, z: 8.4 };
    if (meter.read({ ...still, [axis]: still[axis] + amplitude * Math.sin((2 * Math.PI * hz * at) / 1000), at }).count >= target) return at;
  }
  return null;
}
// เขย่า 4 รอบต่อวินาทีตามช่วงเวลาที่ให้ นอกนั้นวางนิ่ง คืนจำนวนที่นับได้ตอนจบ
function run(meter: Meter, from: number, to: number, moving: boolean) {
  let count = 0;
  for (let at = from; at < to; at += 16) count = meter.read({ x: moving ? 20 * Math.sin((2 * Math.PI * 4 * at) / 1000) : 0, y: 0, z: 9.8, at }).count;
  return count;
}

describe("เขย่าเครื่อง", () => {
  test.each([
    { amplitude: 18, hz: 3 }, { amplitude: 18, hz: 5 }, { amplitude: 30, hz: 4, axis: "z" as const },
    { amplitude: 20, hz: 4, axis: "y" as const }, { amplitude: 20, hz: 4, every: 50 },
  ])("เขย่าจริง กระบอกเริ่มภายในครึ่งวินาที และไม้ตกใน 1 ถึง 3 วินาที %o", (motion) => {
    expect(shake(motion)).toBeLessThan(500);
    const full = shake({ ...motion, target: SHAKE_FULL });
    expect(full).toBeGreaterThan(1000);
    expect(full).toBeLessThan(3000);
  });
  test.each([
    { amplitude: 0, hz: 1 }, { amplitude: 6, hz: 2 }, { amplitude: 9, hz: 4 }, // วางนิ่ง เดิน ขยับมือเบา ๆ
    { amplitude: 18, hz: 0.7 }, // แกว่งแขนช้า ๆ จังหวะห่างเกินไป
  ])("ไม่ใช่การเขย่า ไม่เริ่ม %o", (motion) => {
    expect(shake(motion)).toBeNull();
  });
  test("พลิกเครื่อง 180 องศา หรือวางกระแทกครั้งเดียว ไม่เริ่ม", () => {
    const flip = createShakeMeter();
    const drop = createShakeMeter();
    for (let at = 0; at <= 1500; at += 16) {
      const angle = Math.PI * Math.min(1, at / 300);
      expect(flip.read({ x: 0, y: 9.8 * Math.sin(angle), z: 9.8 * Math.cos(angle), at }).count).toBeLessThan(SHAKE_START);
      expect(drop.read({ x: 0, y: 0, z: at > 500 && at < 580 ? 45 : 9.8, at }).count).toBeLessThan(SHAKE_START);
    }
  });
  test("กระแทกหลายครั้งแต่ห่างกัน ไม่เริ่ม", () => {
    const meter = createShakeMeter();
    for (let at = 0; at <= 8000; at += 16) {
      const bump = at % 800 < 48 ? (Math.floor(at / 800) % 2 ? 25 : -25) : 0;
      expect(meter.read({ x: bump, y: 0, z: 9.8, at }).count).toBeLessThan(SHAKE_START);
    }
  });
  test("คว่ำเครื่องแล้วค่อยเขย่า ก็เริ่ม", () => {
    const meter = createShakeMeter();
    let most = 0;
    for (let at = 0; at <= 4000; at += 16) {
      const swing = at > 2500 ? 18 * Math.sin((2 * Math.PI * 4 * at) / 1000) : 0;
      most = Math.max(most, meter.read({ x: 0, y: 0, z: (at < 500 ? 9.8 : -9.8) + swing, at }).count);
    }
    expect(most).toBeGreaterThan(SHAKE_START);
  });
  test("พักสั้น ๆ แล้วเขย่าต่อ นับต่อจากเดิม พักนานเริ่มใหม่", () => {
    const meter = createShakeMeter();
    const first = run(meter, 0, 800, true);
    expect(first).toBeGreaterThan(SHAKE_START);
    expect(run(meter, 800, 1600, false)).toBe(first);
    const second = run(meter, 1600, 2000, true);
    expect(second).toBeGreaterThan(first);
    expect(run(meter, 2000, 2000 + SHAKE_PAUSE + 300, false)).toBe(0);
  });
  test("สั่งเริ่มนับใหม่ได้ โดยไม่ลืมแรงโน้มถ่วง", () => {
    const meter = createShakeMeter();
    run(meter, 0, 800, true);
    meter.reset();
    expect(run(meter, 800, 1200, false)).toBe(0);
  });
  test("แรงที่คืนมาไม่รวมแรงโน้มถ่วง วางนิ่งจึงเป็นศูนย์", () => {
    const meter = createShakeMeter();
    run(meter, 0, 3000, false);
    const { force } = meter.read({ x: 12, y: 0, z: 9.8, at: 3008 });
    expect(force.x).toBeGreaterThan(11);
    expect(force.z).toBeCloseTo(0);
  });
});

describe("ลากกระบอก", () => {
  const drag = (points: [number, number][]) => {
    const read = createDragMeter(100, 100);
    return points.map(([x, y]) => read(100 + x, 100 + y));
  };
  test("นับจังหวะที่กลับทิศ ทั้งแนวนอนและแนวตั้ง", () => {
    expect(drag([[40, 0], [0, 0], [40, 0], [0, 0]])).toEqual([1, 2, 3, 4]);
    expect(drag([[0, -40], [0, 0], [0, -40], [0, 0]])).toEqual([1, 2, 3, 4]);
  });
  test("ลากไปทางเดียวไกลแค่ไหนก็นับจังหวะเดียว และจังหวะสั้นไม่นับ", () => {
    expect(drag([[50, 0], [150, 0], [250, 0], [350, 0], [450, 0]])).toEqual([1, 1, 1, 1, 1]);
    expect(Math.max(...drag(Array.from({ length: 20 }, (_, i): [number, number] => [i % 2 ? 0 : 30, 0])))).toBe(0);
  });
  test("วัดระยะจากจุดที่เปลี่ยนทิศ ไม่ใช่จากจุดเริ่ม", () => {
    expect(drag([[200, 0], [160, 0], [200, 0], [160, 0]])).toEqual([1, 2, 3, 4]);
    expect(DRAG_FULL).toBeGreaterThan(4);
  });
});
