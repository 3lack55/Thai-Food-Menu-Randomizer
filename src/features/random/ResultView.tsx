import { useEffect, useRef, useState } from "react";
import stick from "../../assets/stick.svg";
import { FoodArt } from "../../components/FoodArt";
import { AskIcon } from "../../components/icons";
import type { Snapshot } from "../../data/snapshot";
import { customAllergyNote, optionLabels, warningTexts } from "../../domain/label";
import type { PickResult } from "../../domain/pick";
import { canReroll } from "../../domain/round";
import type { MenuItem } from "../../domain/types";
import type { Session } from "./session";

type Props = {
  session: Session;
  snapshot: Snapshot;
  menu: MenuItem;
  result: PickResult;
  hasOthers: boolean;
  onAccept: () => Promise<void>;
  onReroll: () => void;
  onRestart: () => void;
};

export function ResultView({ session, snapshot, menu, result, hasOthers, onAccept, onReroll, onRestart }: Props) {
  const { customNames, settings } = snapshot;
  const title = useRef<HTMLHeadingElement>(null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  // ปุ่มที่กดเมื่อครู่หายไปแล้ว ย้ายโฟกัสมาที่ชื่อเมนูให้โปรแกรมอ่านหน้าจออ่านผล
  useEffect(() => {
    title.current?.focus();
  }, []);

  const accept = async () => {
    setSaving(true);
    setFailed(false);
    try {
      await onAccept();
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
    setSaving(false);
  };

  const options = optionLabels(menu, result);
  const warnings = warningTexts(result.warnings, customNames);
  const customNote = customAllergyNote(settings.exclusions, customNames);
  const rerollable = canReroll(session.round);
  const accepted = session.mealId !== null;

  return (
    <div className="result">
      <div className="result-art">
        <FoodArt category={menu.category} friedEgg={result.addOn?.name === "ไข่ดาว"} />
        <img className="stick" src={stick} alt="" />
      </div>
      <div className="result-card">
        <p className="muted">เซียมซีบอกว่า</p>
        <h1 ref={title} tabIndex={-1}>
          {menu.name}
        </h1>
        {options.length > 0 && (
          <ul className="tags" aria-label="รายละเอียด">
            {options.map((option, index) => (
              <li key={index}>{option}</li>
            ))}
          </ul>
        )}
        {!menu.ingredientsKnown && <p className="badge">ยังไม่ระบุส่วนผสม</p>}
        {warnings.length > 0 && (
          <div className="warning" role="note">
            <AskIcon />
            <div>
              {warnings.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          </div>
        )}
        {customNote && <p className="note">{customNote}</p>}
        {settings.exclusions.some(({ level }) => level === "allergy") && (
          <p className="note">แท็กส่วนผสมอิงสูตรทั่วไป ถ้าแพ้อาหารให้ถามร้านทุกครั้ง</p>
        )}
        {session.restRelaxed && <p className="note">ทุกเมนูที่เหลือยังพักอยู่ จึงเลือกเมนูที่ไม่ได้กินนานที่สุดให้</p>}

        {accepted ? (
          <p className="saved" role="status">
            {settings.restDays > 0 ? `บันทึกแล้ว เมนูนี้จะพัก ${settings.restDays} วัน` : "บันทึกแล้ว"}
          </p>
        ) : (
          rerollable && !hasOthers && <p className="note">ไม่มีเมนูอื่นที่ตรงเงื่อนไขแล้ว</p>
        )}
        {failed && (
          <p className="warning" role="alert">
            บันทึกไม่สำเร็จ ลองกดอีกครั้ง
          </p>
        )}
        <div className="actions">
          {!accepted && (
            <button type="button" className="primary" disabled={saving} onClick={() => void accept()}>
              เอาอันนี้
            </button>
          )}
          <div className="row">
            {!accepted && rerollable && hasOthers && (
              <button type="button" className="secondary" disabled={saving} onClick={onReroll}>
                ขอใหม่ (เหลือ {session.round.rerollsLeft})
              </button>
            )}
            <button type="button" className="plain" disabled={saving} onClick={onRestart}>
              เริ่มใหม่
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
