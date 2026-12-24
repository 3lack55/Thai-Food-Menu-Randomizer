import { useRef, useState, type ReactNode } from "react";
import { BottomSheet } from "./BottomSheet";
import { ConfirmSheet } from "./ConfirmSheet";
import { useSave } from "./save";

type Props = {
  title: string;
  changed: boolean; // มีสิ่งที่แก้ค้างไว้ ต้องถามก่อนทิ้ง
  problem: string | null; // เหตุที่ยังบันทึกไม่ได้
  onSave: () => Promise<unknown>;
  remove?: { label: string; title: string; text: string; run: () => Promise<unknown> };
  onClose: () => void;
  children: ReactNode;
};

export function FormSheet({ title, changed, problem, onSave, remove, onClose, children }: Props) {
  const sheet = useRef<HTMLDialogElement>(null);
  const leaving = useRef(false); // บันทึกหรือทิ้งแล้ว ปิดได้โดยไม่ต้องถาม
  const [asking, setAsking] = useState<"discard" | "remove" | null>(null);
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);
  const save = useSave();

  const leave = () => {
    leaving.current = true;
    sheet.current?.close();
  };
  const canDismiss = () => {
    if (leaving.current) return true;
    if (saving) return false;
    if (changed) setAsking("discard");
    return !changed;
  };
  // ปิดแผ่นเมื่อสำเร็จเท่านั้น ล้มแล้วสิ่งที่พิมพ์ยังอยู่
  const run = async (task: () => Promise<unknown>) => {
    setSaving(true);
    if (await save(task)) leave();
    else setSaving(false);
  };
  const submit = () => {
    setTried(true);
    if (!problem) void run(onSave);
  };

  return (
    <BottomSheet
      ref={sheet}
      title={title}
      onClose={onClose}
      canDismiss={canDismiss}
      footer={
        <div className="actions">
          {tried && problem && (
            <p className="warning" role="alert">
              {problem}
            </p>
          )}
          <button type="button" className="primary" disabled={saving} onClick={submit}>
            บันทึก
          </button>
          <div className="row">
            <button
              type="button"
              className="plain"
              disabled={saving}
              onClick={() => {
                if (canDismiss()) leave();
              }}
            >
              ยกเลิก
            </button>
            {remove && (
              <button type="button" className="plain" disabled={saving} onClick={() => setAsking("remove")}>
                {remove.label}
              </button>
            )}
          </div>
        </div>
      }
    >
      <div className="form">{children}</div>
      {asking === "discard" && (
        <ConfirmSheet
          title="ทิ้งที่แก้ไว้ไหม"
          text="สิ่งที่แก้ในหน้านี้ยังไม่ได้บันทึก"
          confirmLabel="ทิ้ง"
          onConfirm={leave}
          onClose={() => setAsking(null)}
        />
      )}
      {asking === "remove" && remove && (
        <ConfirmSheet
          title={remove.title}
          text={remove.text}
          confirmLabel="ลบ"
          onConfirm={() => void run(remove.run)}
          onClose={() => setAsking(null)}
        />
      )}
    </BottomSheet>
  );
}
