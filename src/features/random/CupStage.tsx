import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { Cup } from "../../components/Cup";
import { createDragDetector } from "../../domain/shake";

export const DROP_MS = 1300;
const DRAG_SLOP = 8; // px นิ้วขยับไม่เกินนี้ยังเป็นการแตะ

type Props = { dropping: boolean; hint: string; onTap: () => void; onShaken: () => void };
type Drag = { pointerId: number; x: number; y: number; detect: (x: number, y: number) => boolean };

const within = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

export function CupStage({ dropping, hint, onTap, onShaken }: Props) {
  const drag = useRef<Drag | null>(null);
  const dragged = useRef(false); // เบราว์เซอร์ส่ง click ตามมาหลังปล่อย ถ้าลากมาต้องไม่นับเป็นการแตะ
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null);
  const held = dropping ? null : offset;

  const release = () => {
    drag.current = null;
    setOffset(null);
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    const { isPrimary, button, pointerId, clientX: x, clientY: y } = event;
    if (!isPrimary || button !== 0) return;
    event.currentTarget.setPointerCapture(pointerId);
    dragged.current = false;
    drag.current = { pointerId, x, y, detect: createDragDetector(x, y) };
  };

  const onPointerMove = ({ pointerId, clientX, clientY }: PointerEvent) => {
    const start = drag.current;
    if (!start || start.pointerId !== pointerId) return;
    const x = clientX - start.x;
    const y = clientY - start.y;
    if (Math.hypot(x, y) > DRAG_SLOP) dragged.current = true;
    if (dropping) return;
    if (start.detect(clientX, clientY)) {
      release();
      onShaken();
    } else if (dragged.current) setOffset({ x, y });
  };

  const onPointerEnd = ({ pointerId }: PointerEvent) => {
    if (drag.current?.pointerId === pointerId) release();
  };

  // detail เป็น 0 คือกดจากแป้นพิมพ์
  const onClick = (event: MouseEvent) => {
    if (event.detail === 0 || !dragged.current) onTap();
  };

  const style = {
    "--drop": `${DROP_MS}ms`,
    ...(held && {
      "--tilt": `${within(held.x / 5, 20)}deg`,
      "--slide": `${within(held.x / 3, 40)}px`,
      "--lift": `${within(held.y / 3, 30)}px`,
    }),
  } as CSSProperties;

  return (
    <button
      type="button"
      className={dropping ? "stage dropping" : held ? "stage held" : "stage"}
      style={style}
      aria-label={dropping ? "ข้ามไปดูผล" : "แตะกระบอกเซียมซีเพื่อสุ่ม"}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onClick={onClick}
    >
      <span className="stage-hint">{dropping ? "แตะเพื่อข้าม" : hint}</span>
      <Cup />
    </button>
  );
}
