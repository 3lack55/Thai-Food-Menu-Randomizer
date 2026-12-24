import { BottomSheet } from "../../components/BottomSheet";
import { reasonText, type CustomNames } from "../../domain/label";
import type { CutMenu } from "../../domain/pick";
import type { CutReason, MenuItem } from "../../domain/types";

type Props = {
  cut: CutMenu[];
  confirmed: MenuItem[];
  customNames: CustomNames;
  onConfirm: (id: string, reasons: CutReason[]) => void;
  onUndo: (id: string) => void;
  onClose: () => void;
};

export function CutMenusSheet({ cut, confirmed, customNames, onConfirm, onUndo, onClose }: Props) {
  const texts = (reasons: CutReason[]) => reasons.map((reason) => reasonText(reason, customNames)).join(", ");

  return (
    <BottomSheet title="เมนูที่ถูกตัดออก" onClose={onClose}>
      {cut.length === 0 ? (
        <p className="note">ไม่มีเมนูที่ถูกตัดออก</p>
      ) : (
        <ul className="menu-list" aria-label="ถูกตัดออก">
          {cut.map(({ menu, reasons }) => (
            <li key={menu.id}>
              <div>
                <strong>{menu.name}</strong>
                <p>{texts(reasons)}</p>
              </div>
              <button
                type="button"
                className="secondary"
                aria-label={`ฉันกิน${menu.name}ได้`}
                // ส่งเฉพาะเหตุผลที่แสดงอยู่ การยืนยันจึงไม่ครอบคลุมเรื่องที่ผู้ใช้ยังไม่เห็น
                onClick={() => onConfirm(menu.id, reasons)}
              >
                ฉันกินเมนูนี้ได้
              </button>
            </li>
          ))}
        </ul>
      )}
      {confirmed.length > 0 && (
        <>
          <h3>ที่ยืนยันไว้</h3>
          <ul className="menu-list" aria-label="ที่ยืนยันไว้">
            {confirmed.map(({ id, name, confirmedSafe }) => (
              <li key={id}>
                <div>
                  <strong>{name}</strong>
                  <p>{texts(confirmedSafe)}</p>
                </div>
                <button type="button" className="secondary" aria-label={`ยกเลิกการยืนยัน${name}`} onClick={() => onUndo(id)}>
                  ยกเลิก
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </BottomSheet>
  );
}
