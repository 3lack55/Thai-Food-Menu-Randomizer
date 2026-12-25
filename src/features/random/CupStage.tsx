import { useLayoutEffect, useRef, type CSSProperties, type MouseEvent, type PointerEvent, type RefObject } from "react";
import { Cup } from "../../components/Cup";
import { createDragMeter } from "../../domain/shake";

export const DROP_MS = 1300;
export const RISEN = 0.4; // ส่วนแรกของการตกที่ไม้โผล่ขึ้น การเขย่าทำส่วนนี้ไปแล้ว ต้องตรงกับ stick-fall ใน motion.css
const DRAG_SLOP = 8; // px นิ้วขยับไม่เกินนี้ยังเป็นการแตะ
const GROW_MS = 220;

export type Scene =
  | { kind: "rest" }
  | { kind: "shaking"; ms: number; goal: number } // เขย่าไปแล้วเท่าไร และต้องเขย่าเท่าไรไม้จึงตก
  | { kind: "dropping"; shaken: boolean };
export const REST: Scene = { kind: "rest" };

type Props = {
  stage: RefObject<HTMLButtonElement | null>;
  scene: Scene;
  hint: string;
  onTap: () => void;
  onShake: (ms: number) => void; // เวลาที่ลากเขย่าไปแล้ว
  onRelease: () => void; // ปล่อยมือก่อนไม้ตก
};
type Drag = { pointerId: number; x: number; y: number; read: ReturnType<typeof createDragMeter> };

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const within = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

// ตั้งค่าตรงที่ element เพราะเซนเซอร์ส่งมาถี่กว่าที่ควรวาดหน้าจอใหม่ทั้งหน้า ระยะเป็น px
export function swingCup({ style }: HTMLElement, x: number, y: number) {
  style.setProperty("--tilt", `${within(x / 5, 20)}deg`);
  style.setProperty("--slide", `${within(x / 2, 70)}px`);
  style.setProperty("--lift", `${within(y / 2, 60)}px`);
}
function settleCup({ style }: HTMLElement) {
  for (const name of ["--tilt", "--slide", "--lift"]) style.removeProperty(name);
}

type Boxes = { stage: DOMRect; cup: DOMRect };
// ขยายจากกรอบเดิมไปเต็มจอ หรือหดกลับ ไม่มีกรอบเดิมคือเพิ่งขึ้นมาทับหน้าผล
function animateSize(stage: Element, cup: Element, before: Boxes | null, after: Boxes, full: boolean) {
  const timing = { duration: GROW_MS, easing: "ease-out" };
  if (!before) {
    stage.animate([{ opacity: 0 }, { opacity: 1 }], timing);
    cup.animate([{ scale: 0.6 }, { scale: 1 }], timing);
    return;
  }
  // จุดหมุนของกระบอกใน motion.css อยู่ที่ 50% 90%
  const x = before.cup.x + before.cup.width / 2 - (after.cup.x + after.cup.width / 2);
  const y = before.cup.y + before.cup.height * 0.9 - (after.cup.y + after.cup.height * 0.9);
  const scale = before.cup.height / after.cup.height;
  cup.animate([{ translate: `${x}px ${y}px`, scale }, { translate: "0 0", scale: 1 }], timing);
  if (!full) return;
  const { top, right, bottom, left } = before.stage;
  const from = `inset(${top}px ${after.stage.right - right}px ${after.stage.bottom - bottom}px ${left}px round 28px)`;
  stage.animate([{ clipPath: from }, { clipPath: "inset(0 round 0)" }], timing);
}

export function CupStage({ stage, scene, hint, onTap, onShake, onRelease }: Props) {
  const drag = useRef<Drag | null>(null);
  const dragged = useRef(false); // เบราว์เซอร์ส่ง click ตามมาหลังปล่อย ถ้าลากมาต้องไม่นับเป็นการแตะ
  const boxes = useRef<Boxes | null>(null);
  const wasFull = useRef(false);
  const dropping = scene.kind === "dropping";
  const full = scene.kind !== "rest";

  // วัดทุกครั้งที่วาด จึงรู้กรอบก่อนขยาย
  useLayoutEffect(() => {
    const element = stage.current!;
    const cup = element.querySelector(".cup")!;
    const before = boxes.current;
    const after = { stage: element.getBoundingClientRect(), cup: cup.getBoundingClientRect() };
    boxes.current = after;
    if (wasFull.current === full) return;
    wasFull.current = full;
    if (!full && !drag.current) settleCup(element);
    if (!reducedMotion()) animateSize(element, cup, before, after, full);
  });

  const release = () => {
    drag.current = null;
    settleCup(stage.current!);
    if (scene.kind === "shaking") onRelease();
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    const { isPrimary, button, pointerId, clientX: x, clientY: y } = event;
    if (!isPrimary || button !== 0) return;
    event.currentTarget.setPointerCapture(pointerId);
    dragged.current = false;
    drag.current = { pointerId, x, y, read: createDragMeter(x, y) };
  };

  const onPointerMove = ({ pointerId, clientX, clientY, currentTarget }: PointerEvent<HTMLButtonElement>) => {
    const start = drag.current;
    if (!start || start.pointerId !== pointerId) return;
    const x = clientX - start.x;
    const y = clientY - start.y;
    if (Math.hypot(x, y) > DRAG_SLOP) dragged.current = true;
    if (dragged.current) swingCup(currentTarget, x, y);
    const ms = start.read(clientX, clientY, performance.now());
    if (ms !== null) onShake(ms);
  };

  const onPointerEnd = ({ pointerId }: PointerEvent) => {
    if (drag.current?.pointerId === pointerId) release();
  };

  // detail เป็น 0 คือกดจากแป้นพิมพ์
  const onClick = (event: MouseEvent) => {
    if (event.detail === 0 || !dragged.current) onTap();
  };

  const className = ["stage", full && "full", dropping && "dropping", dropping && scene.shaken && "shaken"];
  const style = {
    "--drop": `${DROP_MS}ms`,
    "--rise": scene.kind === "shaking" ? scene.ms / scene.goal : 0,
  } as CSSProperties;

  return (
    <button
      ref={stage}
      type="button"
      className={className.filter(Boolean).join(" ")}
      style={style}
      aria-label={dropping ? "ข้ามไปดูผล" : "แตะกระบอกเซียมซีเพื่อสุ่ม"}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onClick={onClick}
    >
      <span className="stage-hint">{dropping ? "แตะเพื่อข้าม" : full ? "เขย่าต่อไปจนไม้ตก" : hint}</span>
      <Cup />
    </button>
  );
}
