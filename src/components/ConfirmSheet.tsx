import { useEffect, useRef } from "react";
import { BottomSheet } from "./BottomSheet";

type Props = { title: string; text: string; confirmLabel: string; onConfirm: () => void; onClose: () => void };

export function ConfirmSheet({ title, text, confirmLabel, onConfirm, onClose }: Props) {
  const sheet = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const close = () => sheet.current?.close();

  // showModal โฟกัสปุ่มแรก จึงย้ายมาปุ่มยกเลิก กด Enter พลาดจะได้ไม่เสียข้อมูล
  useEffect(() => {
    cancel.current?.focus();
  }, []);

  return (
    <BottomSheet
      ref={sheet}
      title={title}
      onClose={onClose}
      footer={
        <div className="actions">
          <button
            type="button"
            className="primary"
            onClick={() => {
              // ปิดกล่องนี้ก่อน โฟกัสจึงคืนตามลำดับเมื่อ onConfirm ปิดแผ่นข้างหลังต่อ
              close();
              onConfirm();
            }}
          >
            {confirmLabel}
          </button>
          <button ref={cancel} type="button" className="plain" onClick={close}>
            ยกเลิก
          </button>
        </div>
      }
    >
      <p>{text}</p>
    </BottomSheet>
  );
}
