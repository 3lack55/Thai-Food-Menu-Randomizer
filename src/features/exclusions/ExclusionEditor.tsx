import { useState, type ReactNode } from "react";
import { ConfirmSheet } from "../../components/ConfirmSheet";
import { useSave } from "../../components/save";
import type { AppDatabase } from "../../data/db";
import { addCustomExclusion, deleteCustomIngredient, updateExclusions } from "../../data/exclusions";
import { findExclusion, setLevel, SHELLFISH, updateExclusion, type ExclusionTarget } from "../../domain/exclusionList";
import { seasoningsMadeFrom } from "../../domain/exclusions";
import { INGREDIENT_LABELS, type CustomNames } from "../../domain/label";
import { similarIngredients } from "../../domain/search";
import { MAIN_INGREDIENTS, SEASONINGS, type Exclusion, type ExclusionLevel, type Ingredient } from "../../domain/types";

const LEVELS: [ExclusionLevel, string][] = [["allergy", "แพ้"], ["dislike", "ไม่ชอบ"]];
const builtin = (ingredient: Ingredient): ExclusionTarget => ({ kind: "builtin", ingredient });

type RowProps = {
  label: string;
  level: ExclusionLevel | undefined;
  onPick: (level: ExclusionLevel) => void;
  children?: ReactNode;
};

function LevelRow({ label, level, onPick, children }: RowProps) {
  return (
    <div className="level-row" role="group" aria-label={label}>
      <span>{label}</span>
      <div className="levels">
        {LEVELS.map(([value, text]) => (
          <button key={value} type="button" className="choice" aria-pressed={level === value} onClick={() => onPick(value)}>
            {text}
          </button>
        ))}
        {children}
      </div>
    </div>
  );
}

type DetailsProps = {
  ingredient: Ingredient;
  exclusion: Exclusion;
  onSeasoning: (seasoning: Exclusion["allowedSeasonings"][number], cut: boolean) => void;
  onMayContain: (policy: Exclusion["onMayContain"]) => void;
};

function AllergyDetails({ ingredient, exclusion, onSeasoning, onMayContain }: DetailsProps) {
  const label = INGREDIENT_LABELS[ingredient];
  const seasonings = seasoningsMadeFrom(ingredient);
  const radio = (policy: Exclusion["onMayContain"], text: string) => (
    <label className="option">
      <input
        type="radio"
        name={`may-contain-${ingredient}`}
        checked={exclusion.onMayContain === policy}
        onChange={() => onMayContain(policy)}
      />
      {text}
    </label>
  );

  return (
    <div className="allergy-details">
      {seasonings.length > 0 && (
        <fieldset>
          <legend>เครื่องปรุงที่ทำจาก{label} เอาติ๊กออกถ้ากินได้</legend>
          {seasonings.map((seasoning) => (
            <label key={seasoning} className="option">
              <input
                type="checkbox"
                checked={!exclusion.allowedSeasonings.includes(seasoning)}
                onChange={(event) => onSeasoning(seasoning, event.target.checked)}
              />
              ตัด{INGREDIENT_LABELS[seasoning]}ด้วย
            </label>
          ))}
        </fieldset>
      )}
      <fieldset>
        <legend>เมนูที่บางร้านใส่{label} หรือขอไม่ใส่ได้</legend>
        {radio("cut", "ตัดออกก่อน (แพ้รุนแรงควรเลือกข้อนี้)")}
        {radio("ask", "ให้สุ่มเจอ พร้อมคำเตือน")}
      </fieldset>
      {exclusion.onMayContain === "ask" && (
        <p className="note">ถึงร้านไม่ใส่ ก็อาจปนเปื้อนจากอุปกรณ์เดียวกัน คนแพ้รุนแรงควรเลือกตัดออก</p>
      )}
    </div>
  );
}

type Props = { db: AppDatabase; exclusions: Exclusion[]; customNames: CustomNames };

export function ExclusionEditor({ db, exclusions, customNames }: Props) {
  const save = useSave();
  const [name, setName] = useState("");
  const [removing, setRemoving] = useState<{ id: string; name: string } | null>(null);
  const { exact, similar } = similarIngredients(name);

  const change = (update: (current: Exclusion[]) => Exclusion[]) => void save(() => updateExclusions(db, update));
  // แตะระดับที่เลือกอยู่แล้วคือเอาออก
  const pick = (targets: ExclusionTarget[], level: ExclusionLevel, active: boolean) =>
    change((current) => setLevel(current, targets, active ? null : level));
  const add = async (level: ExclusionLevel) => {
    if (await save(() => addCustomExclusion(db, name, level))) setName("");
  };

  const row = (ingredient: Ingredient) => {
    const target = builtin(ingredient);
    const exclusion = findExclusion(exclusions, target);
    return (
      <li key={ingredient}>
        <LevelRow
          label={INGREDIENT_LABELS[ingredient]}
          level={exclusion?.level}
          onPick={(level) => pick([target], level, exclusion?.level === level)}
        />
        {exclusion?.level === "allergy" && (
          <AllergyDetails
            ingredient={ingredient}
            exclusion={exclusion}
            onSeasoning={(seasoning, cut) =>
              change((current) => {
                const others = (findExclusion(current, target)?.allowedSeasonings ?? []).filter((item) => item !== seasoning);
                return updateExclusion(current, target, { allowedSeasonings: cut ? others : [...others, seasoning] });
              })
            }
            onMayContain={(onMayContain) => change((current) => updateExclusion(current, target, { onMayContain }))}
          />
        )}
      </li>
    );
  };

  const groupLevel = LEVELS.map(([level]) => level).find((level) =>
    SHELLFISH.every((ingredient) => findExclusion(exclusions, builtin(ingredient))?.level === level),
  );

  return (
    <div className="exclusions">
      <p className="note">แท็กส่วนผสมอิงสูตรทั่วไป ถ้าแพ้อาหารให้ถามร้านทุกครั้ง</p>
      <ul>{MAIN_INGREDIENTS.filter((ingredient) => !SHELLFISH.includes(ingredient)).map(row)}</ul>
      <h3>กุ้ง ปู หอย ปลาหมึก</h3>
      <ul>
        <li>
          <LevelRow
            label="ทั้งกลุ่ม"
            level={groupLevel}
            onPick={(level) => pick(SHELLFISH.map(builtin), level, groupLevel === level)}
          />
        </li>
        {SHELLFISH.map(row)}
      </ul>
      <h3>เครื่องปรุง</h3>
      <ul>{SEASONINGS.map(row)}</ul>
      <h3>อย่างอื่น</h3>
      <p className="note">แอปยังไม่รู้ว่าเมนูไหนมีสิ่งนี้ จะตัดเฉพาะเมนูที่คุณติดแท็กเอง ติดได้ในหน้าแก้ไขเมนู</p>
      <ul>
        {Object.entries(customNames).map(([customId, customName]) => {
          const target: ExclusionTarget = { kind: "custom", customId };
          const level = findExclusion(exclusions, target)?.level;
          return (
            <li key={customId}>
              <LevelRow label={customName} level={level} onPick={(next) => pick([target], next, level === next)}>
                <button
                  type="button"
                  className="choice"
                  aria-label={`ลบ${customName}`}
                  onClick={() => setRemoving({ id: customId, name: customName })}
                >
                  ลบ
                </button>
              </LevelRow>
            </li>
          );
        })}
      </ul>
      <input
        className="text-input"
        aria-label="ชื่อสิ่งที่ไม่กิน"
        placeholder="เช่น ผักชี"
        maxLength={40}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      {similar.length > 0 && (
        <p className="note" role="status">
          {exact
            ? `มี${INGREDIENT_LABELS[exact]}ในรายการด้านบนแล้ว ให้เลือกจากตรงนั้น`
            : `ในรายการด้านบนมี${similar.map((item) => INGREDIENT_LABELS[item]).join(", ")} ถ้าตรงกันให้ใช้ตัวนั้น แอปจะตัดเมนูให้เอง`}
        </p>
      )}
      {name.trim() !== "" && !exact && (
        <div className="level-row">
          <span>เพิ่ม {name.trim()} เป็น</span>
          <div className="levels">
            {LEVELS.map(([level, text]) => (
              <button key={level} type="button" className="choice" aria-label={`เพิ่มเป็น${text}`} onClick={() => void add(level)}>
                {text}
              </button>
            ))}
          </div>
        </div>
      )}
      {removing && (
        <ConfirmSheet
          title={`ลบ${removing.name}`}
          text="จะหายจากรายการไม่กินและจากทุกเมนูที่ติดแท็กไว้"
          confirmLabel="ลบ"
          onConfirm={() => void save(() => deleteCustomIngredient(db, removing.id))}
          onClose={() => setRemoving(null)}
        />
      )}
    </div>
  );
}
