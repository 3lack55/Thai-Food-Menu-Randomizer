import { useEffect, useId, useRef, type ReactNode } from "react";

type Props = { title: string; onClose: () => void; children: ReactNode };

export function BottomSheet({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // ห้ามสั่ง close() ใน cleanup เพราะ StrictMode จะปิดแผ่นทันทีที่เปิด
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  // ทุกทางปิดผ่าน dialog.close() เบราว์เซอร์จึงคืนโฟกัสให้ปุ่มที่เปิดแผ่น
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={titleId}
      onClose={onClose}
      // เนื้อหาเต็มแผ่น คลิกที่โดนตัว dialog เองจึงเป็นการแตะพื้นหลัง
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="sheet-body">
        <h2 id={titleId}>{title}</h2>
        <div className="sheet-content">{children}</div>
        <button type="button" className="primary" onClick={() => ref.current?.close()}>
          เสร็จ
        </button>
      </div>
    </dialog>
  );
}
