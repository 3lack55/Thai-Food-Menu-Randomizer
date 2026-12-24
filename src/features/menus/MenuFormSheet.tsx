import { useState } from "react";
import { ChipGroup } from "../../components/ChipGroup";
import { FormSheet } from "../../components/FormSheet";
import type { AppDatabase } from "../../data/db";
import { addMenu, deleteMenu, saveMenuEdits } from "../../data/menus";
import type { Snapshot } from "../../data/snapshot";
import {
  CATEGORY_SHORT_LABELS, INGREDIENT_LABELS, PRICE_LABELS, PROTEIN_LABELS, SOURCE_LABELS, SPICE_LABELS,
} from "../../domain/label";
import { sameContent } from "../../domain/sameContent";
import { toggled } from "../../domain/toggled";
import { MAIN_INGREDIENTS, PROTEINS, SEASONINGS, type AddOn, type Category, type MenuItem } from "../../domain/types";
import { formValues, sameNameMenu, setAddOns, toDraft, toggleIngredient, type FormValues } from "./menuForm";

const CATEGORIES = (Object.keys(CATEGORY_SHORT_LABELS) as Category[]).map(
  (value) => [value, CATEGORY_SHORT_LABELS[value]] as const,
);
const PROTEIN_OPTIONS = PROTEINS.map((value) => [value, PROTEIN_LABELS[value]] as const);
const SPICES = ([0, 1, 2, 3] as const).map((value) => [value, SPICE_LABELS[value]] as const);
const PRICES = ([1, 2, 3] as const).map((value) => [value, PRICE_LABELS[value]] as const);
const SOURCES = (["cook", "buy"] as const).map((value) => [value, SOURCE_LABELS[value]] as const);
const INGREDIENTS = [...MAIN_INGREDIENTS, ...SEASONINGS].map((value) => [value, INGREDIENT_LABELS[value]] as const);

type Props = { db: AppDatabase; snapshot: Snapshot; menu: MenuItem | null; onClose: () => void };

export function MenuFormSheet({ db, snapshot, menu, onClose }: Props) {
  const [initial] = useState(() => formValues(menu));
  const [values, setValues] = useState(initial);
  const set = (changes: Partial<FormValues>) => setValues((current) => ({ ...current, ...changes }));
  const changeAddOns = (addOns: AddOn[]) => setValues((current) => setAddOns(current, addOns));
  const changeAddOn = (index: number, changes: Partial<AddOn>) =>
    changeAddOns(values.addOns.map((addOn, i) => (i === index ? { ...addOn, ...changes } : addOn)));

  const draft = toDraft(values);
  const same = sameNameMenu(snapshot.menus, values.name, menu?.id);
  const customs = Object.entries(snapshot.customNames);

  return (
    <FormSheet
      title={menu ? "แก้ไขเมนู" : "เพิ่มเมนู"}
      changed={!sameContent(values, initial)}
      problem={draft ? null : "ใส่ชื่อเมนูและเลือกประเภทก่อน"}
      onSave={async () => {
        if (!draft) return;
        await (menu ? saveMenuEdits(db, menu.id, draft) : addMenu(db, draft));
      }}
      remove={
        menu?.origin === "user"
          ? {
              label: "ลบเมนู",
              title: `ลบ${menu.name}`,
              text: "เมนูนี้จะหายจากทุกชุด ส่วนประวัติที่บันทึกไว้ยังอยู่",
              run: () => deleteMenu(db, menu.id),
            }
          : undefined
      }
      onClose={onClose}
    >
      <div className="field">
        <h3>ชื่อเมนู</h3>
        <input
          className="text-input"
          aria-label="ชื่อเมนู"
          maxLength={60}
          value={values.name}
          onChange={(event) => set({ name: event.target.value })}
        />
        {same && (
          <p className="note" role="status">
            มีเมนูชื่อ {same.name} อยู่แล้ว{same.hidden && " แต่ซ่อนไว้"}
          </p>
        )}
      </div>
      <ChipGroup
        label="ประเภท"
        options={CATEGORIES}
        selected={values.category ? [values.category] : []}
        onToggle={(category) => set({ category })}
      />
      <details open={menu !== null}>
        <summary>รายละเอียดเพิ่มเติม</summary>
        <p className="note">ไม่ต้องกรอกครบ ช่องที่เว้นไว้จะเก็บเป็น ยังไม่ระบุ</p>
        <ChipGroup
          label="เนื้อสัตว์ที่เลือกได้"
          options={PROTEIN_OPTIONS}
          selected={values.proteinOptions}
          onToggle={(value) => set({ proteinOptions: toggled(values.proteinOptions, value) })}
        />
        <ChipGroup
          label="ความเผ็ดที่เลือกได้"
          options={SPICES}
          selected={values.spiceOptions}
          onToggle={(value) => set({ spiceOptions: toggled(values.spiceOptions, value) })}
        />
        <ChipGroup
          label="งบ"
          options={PRICES}
          selected={values.price ? [values.price] : []}
          onToggle={(price) => set({ price: values.price === price ? null : price })}
        />
        <ChipGroup
          label="ทำเองหรือซื้อ"
          options={SOURCES}
          selected={values.sources}
          onToggle={(value) => set({ sources: toggled(values.sources, value) })}
        />
        <ChipGroup
          label="มีแน่ เอาออกไม่ได้"
          options={INGREDIENTS}
          selected={values.contains}
          onToggle={(value) => setValues((current) => toggleIngredient(current, "contains", value))}
        />
        <ChipGroup
          label="บางร้านใส่ หรือขอไม่ใส่ได้"
          options={INGREDIENTS}
          selected={values.mayContain}
          onToggle={(value) => setValues((current) => toggleIngredient(current, "mayContain", value))}
        />
        {customs.length > 0 && (
          <ChipGroup
            label="มีสิ่งที่คุณเพิ่มเอง"
            options={customs}
            selected={values.customContains}
            onToggle={(id) => set({ customContains: toggled(values.customContains, id) })}
          />
        )}
        <div className="field">
          <h3>ของเพิ่ม เช่น ไข่ดาว</h3>
          {values.addOns.map((addOn, index) => (
            <div key={index} className="add-on">
              <div className="row">
                <input
                  className="text-input"
                  aria-label={`ชื่อของเพิ่มที่ ${index + 1}`}
                  maxLength={40}
                  value={addOn.name}
                  onChange={(event) => changeAddOn(index, { name: event.target.value })}
                />
                <button
                  type="button"
                  className="choice"
                  aria-label={`ลบของเพิ่มที่ ${index + 1}`}
                  onClick={() => changeAddOns(values.addOns.filter((_, i) => i !== index))}
                >
                  ลบ
                </button>
              </div>
              <details>
                <summary>
                  {addOn.contains.length > 0
                    ? `มี${addOn.contains.map((item) => INGREDIENT_LABELS[item]).join(", ")}`
                    : "ยังไม่ระบุว่ามีอะไร"}
                </summary>
                <ChipGroup
                  label={`ส่วนผสมของ${addOn.name.trim() || `ของเพิ่มที่ ${index + 1}`}`}
                  options={INGREDIENTS}
                  selected={addOn.contains}
                  onToggle={(value) => changeAddOn(index, { contains: toggled(addOn.contains, value) })}
                />
              </details>
            </div>
          ))}
          <button type="button" className="secondary" onClick={() => changeAddOns([...values.addOns, { name: "", contains: [] }])}>
            เพิ่มของเพิ่ม
          </button>
        </div>
        <label className="option">
          <input
            type="checkbox"
            checked={values.ingredientsKnown}
            onChange={(event) => set({ ingredientsKnown: event.target.checked })}
          />
          ระบุส่วนผสมครบแล้ว รวมของเพิ่ม
        </label>
      </details>
      {!values.ingredientsKnown && (
        <p className="note">ยังไม่ระบุส่วนผสมครบ ถ้าตั้งไว้ว่าแพ้อะไร จะสุ่มไม่เจอเมนูนี้จนกว่าจะยืนยัน</p>
      )}
      {menu && (
        <label className="option">
          <input type="checkbox" checked={values.hidden} onChange={(event) => set({ hidden: event.target.checked })} />
          ซ่อนเมนูนี้ ไม่ให้สุ่มเจอ
        </label>
      )}
    </FormSheet>
  );
}
