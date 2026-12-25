// ค่าความแรงคำนวณจากสัญญาณจำลอง ปรับได้หลังลองกับเครื่องจริง
const JOLT = 11; // m/s² ที่เกินแรงโน้มถ่วง จึงนับเป็นการกระตุกหนึ่งครั้ง
const JOLTS_NEEDED = 4;
const MAX_GAP = 500; // ms
const GRAVITY_TIME = 400; // ms ยิ่งมาก แรงโน้มถ่วงที่ประมาณไว้ยิ่งตามการเอียงช้า
const DRAG_SWING = 36; // px
const SWINGS_NEEDED = 4;

export type MotionSample = { x: number; y: number; z: number; at: number }; // m/s² รวมแรงโน้มถ่วง, ms

// คืน true เมื่อเขย่าครบหนึ่งครั้ง แล้วเริ่มนับใหม่
export function createShakeDetector(): (sample: MotionSample) => boolean {
  // เครื่องที่ไม่มีไจโรไม่ส่ง acceleration มาให้ จึงประมาณแรงโน้มถ่วงเอง
  let gravity: MotionSample | null = null;
  let last: MotionSample | null = null; // การกระตุกครั้งที่นับล่าสุด
  let count = 0;

  return (sample) => {
    gravity ??= sample;
    const share = 1 - Math.exp(-(sample.at - gravity.at) / GRAVITY_TIME);
    gravity = {
      x: gravity.x + (sample.x - gravity.x) * share,
      y: gravity.y + (sample.y - gravity.y) * share,
      z: gravity.z + (sample.z - gravity.z) * share,
      at: sample.at,
    };
    const jolt = { x: sample.x - gravity.x, y: sample.y - gravity.y, z: sample.z - gravity.z, at: sample.at };
    if (Math.hypot(jolt.x, jolt.y, jolt.z) < JOLT) return false;

    if (!last || jolt.at - last.at > MAX_GAP) count = 1;
    else if (jolt.x * last.x + jolt.y * last.y + jolt.z * last.z < 0) count += 1;
    else return false; // ยังไปทางเดิม

    last = jolt;
    if (count < JOLTS_NEEDED) return false;
    last = null;
    return true;
  };
}

// นับจังหวะตามแกนเดียว ระยะวัดจากจุดที่ไกลที่สุดก่อนกลับทิศ
function createSwingCounter(start: number) {
  let turn = start;
  let direction = 0;
  let count = 0;

  return (position: number) => {
    const move = position - turn;
    if (move * direction > 0) turn = position;
    else if (Math.abs(move) >= DRAG_SWING) {
      direction = Math.sign(move);
      turn = position;
      count += 1;
    }
    return count;
  };
}

// คืน true เมื่อลากกลับไปมาครบ
export function createDragDetector(x: number, y: number): (x: number, y: number) => boolean {
  const across = createSwingCounter(x);
  const along = createSwingCounter(y);
  return (nextX, nextY) => Math.max(across(nextX), along(nextY)) >= SWINGS_NEEDED;
}
