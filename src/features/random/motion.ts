import { useEffect, useEffectEvent, useState } from "react";
import { createShakeMeter, SHAKE_START } from "../../domain/shake";

export type MotionAccess = "unavailable" | "ask" | "granted" | "denied";
export type Motion = { access: MotionAccess; request: () => Promise<void> };

// TypeScript ยังไม่รู้จัก requestPermission ที่ Safari และ Chrome รุ่นใหม่มี
type PermissionApi = { requestPermission?: () => Promise<string> };
const sensor = () =>
  typeof DeviceMotionEvent === "undefined" ? null : (DeviceMotionEvent as unknown as PermissionApi);

export function useMotion(): Motion {
  const [access, setAccess] = useState<MotionAccess>(() => {
    const api = sensor();
    return api && !api.requestPermission ? "granted" : "unavailable";
  });

  // ถามเงียบ ๆ หนึ่งครั้ง Chrome ตอบได้เลย ส่วน iPhone ปฏิเสธเพราะยังไม่ได้แตะ จึงต้องมีปุ่มขอ
  useEffect(() => {
    sensor()
      ?.requestPermission?.()
      .then(
        (answer) => setAccess(answer === "granted" || answer === "denied" ? answer : "ask"),
        () => setAccess("ask"),
      );
  }, []);

  // ต้องเรียกจาก onClick โดยตรง ห้ามมี await ก่อน requestPermission
  const request = async () => {
    try {
      const answer = await sensor()?.requestPermission?.();
      setAccess(answer === "granted" ? "granted" : "denied");
    } catch (error) {
      console.warn(error);
      setAccess("denied");
    }
  };

  return { access, request };
}

type ShakeHandlers = {
  blocked: () => boolean; // ช่วงที่การเขย่าต้องไม่นับ
  onShake: (ms: number) => void; // ทุกจังหวะที่นับเพิ่ม ส่งเวลาที่เขย่าไปแล้ว
  onMove: (x: number, y: number) => void; // แรงที่เครื่องได้รับ ตามแกนของจอ m/s²
};

// คืน true เมื่อเซนเซอร์ส่งค่ามาจริง คอมพิวเตอร์ส่วนใหญ่ส่งค่าว่าง
export function useShake(active: boolean, handlers: ShakeHandlers): boolean {
  const [sensed, setSensed] = useState(false);
  const blocked = useEffectEvent(handlers.blocked);
  const shaken = useEffectEvent(handlers.onShake);
  const moved = useEffectEvent(handlers.onMove);

  useEffect(() => {
    if (!active) return;
    const meter = createShakeMeter();
    let counted = 0;
    const listen = (event: DeviceMotionEvent) => {
      const acceleration = event.accelerationIncludingGravity;
      if (acceleration?.x == null || acceleration.y == null || acceleration.z == null) return;
      setSensed(true);
      const { x, y, z } = acceleration;
      const { force, count, shaken: ms } = meter.read({ x, y, z, at: performance.now() });
      // เขย่าเข้าหาตัวก็ให้กระบอกขยับขึ้นลง
      moved(force.x, force.y + force.z);
      if (blocked()) {
        meter.reset();
        counted = 0;
        return;
      }
      if (count > counted && count >= SHAKE_START) shaken(ms);
      counted = count;
    };
    window.addEventListener("devicemotion", listen);
    return () => window.removeEventListener("devicemotion", listen);
  }, [active]);

  return sensed;
}
