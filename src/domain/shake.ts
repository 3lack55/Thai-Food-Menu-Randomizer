// ค่าความแรงผ่านการลองกับเครื่องจริงแล้ว
const JOLT = 11; // m/s² ที่เกินแรงโน้มถ่วง จึงนับเป็นการกระตุกหนึ่งครั้ง
const MAX_GAP = 500; // ms ระหว่างจังหวะแรก ๆ กันการเดินหรือกระแทกเป็นครั้งคราว
const GRAVITY_TIME = 400; // ms ยิ่งมาก แรงโน้มถ่วงที่ประมาณไว้ยิ่งตามการเอียงช้า
export const SHAKE_START = 3; // จังหวะ กระบอกเริ่มขยาย
export const SHAKE_FULL = 14; // จังหวะ ไม้ตก ราว 2 วินาที
export const SHAKE_PAUSE = 1200; // ms หยุดนานเกินนี้ถือว่าเลิกเขย่า
const DRAG_SWING = 36; // px
export const DRAG_FULL = 8; // จังหวะ

export type MotionSample = { x: number; y: number; z: number; at: number }; // m/s² รวมแรงโน้มถ่วง, ms

// แยกแรงเขย่าออกจากแรงโน้มถ่วง และนับจังหวะที่กลับทิศติดต่อกัน
export function createShakeMeter() {
  // เครื่องที่ไม่มีไจโรไม่ส่ง acceleration มาให้ จึงประมาณแรงโน้มถ่วงเอง
  let gravity: MotionSample | null = null;
  let last: MotionSample | null = null; // การกระตุกครั้งที่นับล่าสุด
  let count = 0;

  const reset = () => {
    last = null;
    count = 0;
  };
  const read = (sample: MotionSample): { force: MotionSample; count: number } => {
    gravity ??= sample;
    const share = 1 - Math.exp(-(sample.at - gravity.at) / GRAVITY_TIME);
    gravity = {
      x: gravity.x + (sample.x - gravity.x) * share,
      y: gravity.y + (sample.y - gravity.y) * share,
      z: gravity.z + (sample.z - gravity.z) * share,
      at: sample.at,
    };
    const force = { x: sample.x - gravity.x, y: sample.y - gravity.y, z: sample.z - gravity.z, at: sample.at };
    if (last && force.at - last.at > (count >= SHAKE_START ? SHAKE_PAUSE : MAX_GAP)) reset();
    const turned = !last || force.x * last.x + force.y * last.y + force.z * last.z < 0;
    if (turned && Math.hypot(force.x, force.y, force.z) >= JOLT) {
      last = force;
      count += 1;
    }
    return { force, count };
  };
  return { read, reset };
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

// คืนจำนวนจังหวะที่ลากกลับไปมา
export function createDragMeter(x: number, y: number): (x: number, y: number) => number {
  const across = createSwingCounter(x);
  const along = createSwingCounter(y);
  return (nextX, nextY) => Math.max(across(nextX), along(nextY));
}
