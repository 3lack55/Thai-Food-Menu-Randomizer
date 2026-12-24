import { useRef, useState } from "react";
import { Cup } from "../../components/Cup";
import { FoodArt } from "../../components/FoodArt";
import { CaretIcon } from "../../components/icons";
import type { AppDatabase } from "../../data/db";
import { confirmSafe, undoConfirmedSafe } from "../../data/menus";
import { recordMeal, saveSettings, type Snapshot } from "../../data/snapshot";
import { buildLabel } from "../../domain/label";
import { NO_FILTERS, type Filters } from "../../domain/pick";
import type { Category, Rng } from "../../domain/types";
import { CutMenusSheet } from "./CutMenusSheet";
import { FilterBar } from "./FilterBar";
import { MenuPickerSheet } from "./MenuPickerSheet";
import { ResultView } from "./ResultView";
import { ScopeSheet } from "./ScopeSheet";
import { activeSession, currentMenu, poolOf, restart, setFilters, setScope, spinSession, type Session } from "./session";
import { toggled } from "./toggled";

export type RandomScreenProps = {
  db: AppDatabase;
  snapshot: Snapshot;
  session: Session;
  onSession: (update: (session: Session) => Session) => void;
  rng: Rng;
  now: () => number;
};

// ชื่อสั้นกว่า CATEGORY_LABELS เพราะต้องเรียง 6 ปุ่มในจอกว้าง 360 px
const CATEGORY_BUTTONS: [Category, string][] = [
  ["rice", "ข้าว"], ["noodle", "เส้น"], ["curry", "แกง ต้ม"], ["stirfry", "ผัด ทอด"], ["salad", "ยำ อีสาน"], ["dip", "น้ำพริก"],
];

const EMPTY_TEXTS = {
  scope: "ยังไม่มีเมนูให้สุ่ม",
  exclusions: "ทุกเมนูมีสิ่งที่คุณไม่กิน",
  filters: "ไม่มีเมนูที่ตรงกับตัวกรอง",
};

export function RandomScreen({ db, snapshot, session: stored, onSession, rng, now }: RandomScreenProps) {
  const [sheet, setSheet] = useState<"scope" | "picker" | "cut" | null>(null);
  const scopeButton = useRef<HTMLButtonElement>(null);
  const session = activeSession(stored, snapshot);
  const pool = poolOf(session, snapshot, now());
  const menu = currentMenu(session, snapshot);
  const result = session.round.current;
  const spinAgain = () => onSession((current) => spinSession(current, snapshot, rng, now()));

  if (menu && result) {
    const accept = async () => {
      await recordMeal(db, { menuId: menu.id, eatenAt: now(), label: buildLabel(menu, result) });
      onSession((current) => ({ ...current, accepted: true }));
    };
    return (
      <ResultView
        // ผลใหม่เริ่ม state ของหน้าผลใหม่ และย้ายโฟกัสอีกครั้ง
        key={session.round.shownMenuIds.length}
        session={session}
        snapshot={snapshot}
        menu={menu}
        result={result}
        hasOthers={pool.fresh.length > 0}
        onAccept={accept}
        onReroll={spinAgain}
        onRestart={() => onSession(restart)}
      />
    );
  }

  const { menus, collections, settings } = snapshot;
  const { scope, filters } = session;
  const visibleIds = new Set(menus.filter(({ hidden }) => !hidden).map(({ id }) => id));
  const visible = (ids: string[]) => ids.filter((id) => visibleIds.has(id));
  const scopeName =
    scope.kind === "all"
      ? "จากทุกเมนู"
      : scope.kind === "picked"
        ? "จากที่เลือกเอง"
        : `จากชุด ${collections.find(({ id }) => id === scope.id)?.name ?? "ที่ถูกลบ"}`;
  // "shown" ไม่เกิดบนหน้านี้ เพราะยังไม่มีผลแปลว่ายังไม่มีเมนูที่ออกไปแล้ว
  const empty = pool.emptyReason === "shown" ? null : pool.emptyReason;
  const available = pool.matched.length - pool.restingCount;
  const confirmed = menus.filter(({ hidden, confirmedSafe }) => !hidden && confirmedSafe.length > 0);
  const cutLabel =
    pool.cut.length > 0
      ? `ตัดออก ${pool.cut.length} เมนู`
      : confirmed.length > 0
        ? `ยืนยันไว้ ${confirmed.length} เมนู`
        : null;
  const changeFilters = (next: Filters) => onSession((current) => setFilters(current, next));

  return (
    <div className="home">
      <div className="row between">
        <h1>วันนี้กินอะไรดี</h1>
        <button ref={scopeButton} type="button" className="link" onClick={() => setSheet("scope")}>
          <span>{scopeName}</span>
          <CaretIcon />
        </button>
      </div>
      <div className="categories" role="group" aria-label="ประเภท">
        {CATEGORY_BUTTONS.map(([category, label]) => (
          <button
            key={category}
            type="button"
            aria-pressed={filters.categories.includes(category)}
            onClick={() => changeFilters({ ...filters, categories: toggled(filters.categories, category) })}
          >
            <span className="category-art">
              <FoodArt category={category} />
            </span>
            {label}
          </button>
        ))}
      </div>
      <FilterBar filters={filters} onChange={changeFilters} />

      {empty ? (
        <div className="stage empty" role="status">
          {EMPTY_TEXTS[empty]}
        </div>
      ) : (
        <button type="button" className="stage" aria-label="แตะกระบอกเซียมซีเพื่อสุ่ม" onClick={spinAgain}>
          <span className="stage-hint">แตะกระบอกเพื่อสุ่ม</span>
          <Cup />
        </button>
      )}

      {(!empty || cutLabel) && (
        <div className="counts row between">
          {!empty &&
            (available > 0 ? (
              <p>
                สุ่มได้ {available} เมนู{" "}
                {pool.restingCount > 0 && <span className="muted">พักอยู่ {pool.restingCount}</span>}
              </p>
            ) : (
              <p>พักอยู่ทั้ง {pool.restingCount} เมนู</p>
            ))}
          {cutLabel && (
            <button type="button" className="link" onClick={() => setSheet("cut")}>
              {cutLabel}
            </button>
          )}
        </div>
      )}

      <div className="actions">
        {empty === null && (
          <button type="button" className="primary" onClick={spinAgain}>
            สุ่มให้เลย
          </button>
        )}
        {empty === "scope" && scope.kind === "picked" && (
          <button type="button" className="primary" onClick={() => setSheet("picker")}>
            เลือกเมนู
          </button>
        )}
        {empty === "exclusions" && (
          <button type="button" className="primary" onClick={() => setSheet("cut")}>
            ดูเมนูที่ถูกตัด
          </button>
        )}
        {((empty === "scope" && scope.kind !== "picked") || empty === "exclusions") && (
          <button type="button" className={empty === "scope" ? "primary" : "secondary"} onClick={() => setSheet("scope")}>
            เปลี่ยนขอบเขต
          </button>
        )}
        {empty === "filters" && (
          <button type="button" className="primary" onClick={() => changeFilters(NO_FILTERS)}>
            ล้างตัวกรอง
          </button>
        )}
      </div>

      {sheet === "scope" && (
        <ScopeSheet
          scope={scope}
          collections={collections.map((collection) => ({ ...collection, menuIds: visible(collection.menuIds) }))}
          pickedCount={visible(settings.pickedMenuIds).length}
          onChange={(next) => onSession((current) => setScope(current, next))}
          onPickMenus={() => setSheet("picker")}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "cut" && (
        <CutMenusSheet
          cut={pool.cut}
          confirmed={confirmed}
          customNames={snapshot.customNames}
          onConfirm={(id, reasons) => {
            confirmSafe(db, id, reasons).catch((error: unknown) => console.error(error));
          }}
          onUndo={(id) => {
            undoConfirmedSafe(db, id).catch((error: unknown) => console.error(error));
          }}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "picker" && (
        <MenuPickerSheet
          menus={menus}
          pickedIds={settings.pickedMenuIds}
          onChange={(pickedMenuIds) => {
            saveSettings(db, { pickedMenuIds }).catch((error: unknown) => console.error(error));
          }}
          onClose={() => {
            setSheet(null);
            // ปุ่มที่เปิดแผ่นนี้หายไปแล้ว คืนโฟกัสให้ปุ่มขอบเขตแทน
            scopeButton.current?.focus();
          }}
        />
      )}
    </div>
  );
}
