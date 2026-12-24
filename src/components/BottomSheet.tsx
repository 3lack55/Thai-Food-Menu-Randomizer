import { useEffect, useId, useRef, type ReactNode, type RefObject } from "react";
import { SaveNotice } from "./save";

type Props = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  ref?: RefObject<HTMLDialogElement | null>;
  footer?: ReactNode; // แทนปุ่ม "เสร็จ"
  canDismiss?: () => boolean; // false = พื้นหลัง Escape และปุ่มย้อนกลับไม่ปิดแผ่น
};

export function BottomSheet({ title, onClose, children, ref, footer, canDismiss = () => true }: Props) {
  const own = useRef<HTMLDialogElement>(null);
  const dialog = ref ?? own;
  const titleId = useId();

  // ห้ามสั่ง close() ใน cleanup เพราะ StrictMode จะปิดแผ่นทันทีที่เปิด
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [dialog]);

  // ทุกทางปิดผ่าน dialog.close() เบราว์เซอร์จึงคืนโฟกัสให้ปุ่มที่เปิดแผ่น
  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby={titleId}
      // React ส่ง close และ cancel ของแผ่นที่ซ้อนอยู่ขึ้นมาถึงแผ่นแม่ด้วย จึงรับเฉพาะของตัวเอง
      onCancel={(event) => {
        if (event.target === event.currentTarget && event.cancelable && !canDismiss()) event.preventDefault();
      }}
      onClose={(event) => {
        if (event.target !== event.currentTarget) return;
        // กด Escape หรือย้อนกลับซ้ำติดกัน เบราว์เซอร์ปิดแผ่นโดยไม่ให้ขัด จึงต้องเปิดคืน
        if (canDismiss()) onClose();
        else event.currentTarget.showModal();
      }}
      // เนื้อหาเต็มแผ่น คลิกที่โดนตัว dialog เองจึงเป็นการแตะพื้นหลัง
      onClick={(event) => {
        if (event.target === event.currentTarget && canDismiss()) event.currentTarget.close();
      }}
    >
      <div className="sheet-body">
        <h2 id={titleId}>{title}</h2>
        <div className="sheet-content">{children}</div>
        <SaveNotice />
        {footer ?? (
          <button type="button" className="primary" onClick={() => dialog.current?.close()}>
            เสร็จ
          </button>
        )}
      </div>
    </dialog>
  );
}
