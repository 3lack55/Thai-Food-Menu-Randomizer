import { useEffect, useEffectEvent, useRef, useState } from "react";
import { FoodArt } from "../../components/FoodArt";
import { CaretIcon } from "../../components/icons";
import { useSave } from "../../components/save";
import type { AppDatabase } from "../../data/db";
import { confirmSafe, undoConfirmedSafe } from "../../data/menus";
import { recordMeal, saveSettings, type Snapshot } from "../../data/snapshot";
import { buildLabel, CATEGORY_SHORT_LABELS } from "../../domain/label";
import { NO_FILTERS, type Filters } from "../../domain/pick";
import { canReroll } from "../../domain/round";
import type { Category, Rng } from "../../domain/types";
import { SHAKE_PAUSE, shakeGoal } from "../../domain/shake";
import { CupStage, DROP_MS, reducedMotion, REST, RISEN, swingCup, type Scene } from "./CupStage";
import { CutMenusSheet } from "./CutMenusSheet";
import { FilterBar } from "./FilterBar";
import { MenuPickerSheet } from "./MenuPickerSheet";
import { useShake, type Motion } from "./motion";
import { ResultView } from "./ResultView";
import { ScopeSheet } from "./ScopeSheet";
import { activeSession, currentMenu, poolOf, restart, setFilters, setScope, spinSession, type Session } from "./session";
import { toggled } from "../../domain/toggled";
import { ExclusionsSheet } from "../exclusions/ExclusionsSheet";

export type RandomScreenProps = {
  db: AppDatabase;
  snapshot: Snapshot;
  session: Session;
  onSession: (update: (session: Session) => Session) => void;
  rng: Rng;
  now: () => number;
  onManage: (tab: "menus" | "collections") => void;
  motion: Motion;
};

const FORCE_PX = 6; // px ที่กระบอกขยับต่อแรงเขย่า 1 m/s²
const SHAKE_COOLDOWN = 2000; // ms หลังขึ้นผล คนที่เขย่าค้างอยู่จึงไม่เสียสิทธิ์ขอใหม่

const EMPTY_TEXTS = {
  scope: "ยังไม่มีเมนูให้สุ่ม",
  exclusions: "ทุกเมนูมีสิ่งที่คุณไม่กิน",
  filters: "ไม่มีเมนูที่ตรงกับตัวกรอง",
};

export function RandomScreen({
  db,
  snapshot,
  session: stored,
  onSession,
  rng,
  now,
  onManage,
  motion,
}: RandomScreenProps) {
  const [sheet, setSheet] = useState<"scope" | "picker" | "cut" | "exclusions" | null>(null);
  const [scene, setScene] = useState<Scene>(REST);
  const [saving, setSaving] = useState(false);
  const scopeButton = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLButtonElement>(null);
  const shownAt = useRef(-Infinity);
  const save = useSave();
  const dropping = scene.kind === "dropping";
  const session = activeSession(stored, snapshot);
  const pool = poolOf(session, snapshot, now());
  const menu = currentMenu(session, snapshot);
  const result = session.round.current;
  const canSpin =
    pool.fresh.length > 0 && (!result || (session.mealId === null && !saving && canReroll(session.round)));
  // สุ่มจริงตอนไม้ถึงพื้น ออกจากหน้ากลางทางจึงไม่เสียสิทธิ์ขอใหม่
  const reveal = () => {
    setScene(REST);
    shownAt.current = performance.now();
    onSession((current) => spinSession(current, snapshot, rng, now()));
  };
  const drop = () => {
    if (canSpin) setScene({ kind: "dropping", shaken: false });
  };
  // ไม้โผล่ขึ้นตามเวลาที่เขย่าหรือลากจริง ครบแล้วจึงตก เวลาที่ต้องเขย่าสุ่มใหม่ทุกครั้งที่เริ่ม
  const shake = (ms: number) => {
    if (!canSpin || dropping) return;
    const goal = scene.kind === "shaking" ? scene.goal : shakeGoal(rng);
    setScene(ms >= goal ? { kind: "dropping", shaken: true } : { kind: "shaking", ms, goal });
  };
  // ปุ่มสุ่ม การแตะกระบอก และปุ่มขอใหม่ กดซ้ำระหว่างไม้ตกคือข้าม
  const spinOrSkip = () => {
    if (dropping || reducedMotion()) reveal();
    else drop();
  };
  const land = useEffectEvent(() => {
    // เปิดแผ่นระหว่างไม้ตกถือว่ายังไม่ได้สุ่ม ไม่เช่นนั้นแผ่นจะหายไปแล้วโผล่กลับมาตอนเริ่มใหม่
    if (document.querySelector("dialog[open]")) setScene(REST);
    else reveal();
  });
  const shakeOn = snapshot.settings.shakeEnabled && motion.access === "granted";
  const sensed = useShake(shakeOn, {
    blocked: () => {
      const tooSoon = performance.now() - shownAt.current < SHAKE_COOLDOWN;
      // เปิดแผ่นอยู่ต้องไม่สุ่มข้างหลัง
      return tooSoon || document.querySelector("dialog[open]") !== null;
    },
    onShake: shake,
    onMove: (x, y) => {
      if (stage.current && scene.kind !== "rest" && !reducedMotion()) swingCup(stage.current, x * FORCE_PX, y * FORCE_PX);
    },
  });

  useEffect(() => {
    if (scene.kind === "rest") return;
    // เลิกเขย่ากลางทาง กระบอกหดกลับและยังไม่ได้สุ่ม
    if (scene.kind === "shaking") {
      const timer = setTimeout(() => setScene(REST), SHAKE_PAUSE);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => land(), scene.shaken ? DROP_MS * (1 - RISEN) : DROP_MS);
    return () => clearTimeout(timer);
  }, [scene]);

  const hint = shakeOn && sensed ? "เขย่าเครื่อง หรือแตะกระบอก" : "แตะหรือลากกระบอกไปมา";
  const cup = (
    <CupStage
      stage={stage}
      scene={scene}
      hint={hint}
      onTap={spinOrSkip}
      onShake={shake}
      onRelease={() => setScene(REST)}
    />
  );

  if (menu && result) {
    // ขอใหม่: ซ่อนผลเดิมระหว่างเขย่าและไม้ตก จะได้กดรับไม่ได้ เลิกเขย่าแล้วผลเดิมกลับมา
    if (scene.kind !== "rest") return <div className="home">{cup}</div>;
    const accept = async () => {
      setSaving(true);
      await save(async () => {
        const mealId = await recordMeal(db, { menuId: menu.id, eatenAt: now(), label: buildLabel(menu, result) });
        onSession((current) => ({ ...current, mealId }));
      });
      setSaving(false);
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
        saving={saving}
        onAccept={() => void accept()}
        onReroll={spinOrSkip}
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
  // ปุ่มที่เปิดแผ่นอาจหายไปแล้ว คืนโฟกัสให้ปุ่มขอบเขตแทน
  const closeToScope = () => {
    setSheet(null);
    scopeButton.current?.focus();
  };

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
        {(Object.keys(CATEGORY_SHORT_LABELS) as Category[]).map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={filters.categories.includes(category)}
            onClick={() => changeFilters({ ...filters, categories: toggled(filters.categories, category) })}
          >
            <span className="category-art">
              <FoodArt category={category} />
            </span>
            {CATEGORY_SHORT_LABELS[category]}
          </button>
        ))}
      </div>
      <FilterBar filters={filters} onChange={changeFilters} />

      {empty ? (
        <div className="stage empty" role="status">
          {EMPTY_TEXTS[empty]}
        </div>
      ) : (
        cup
      )}

      {motion.access === "ask" && settings.shakeEnabled && empty === null && (
        <button type="button" className="secondary" onClick={() => void motion.request()}>
          เปิดการเขย่า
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
          <button type="button" className="primary" onClick={spinOrSkip}>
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
        {empty === "scope" && scope.kind === "all" && (
          <button type="button" className="primary" onClick={() => onManage("menus")}>
            ไปที่เมนู
          </button>
        )}
        {empty === "scope" && scope.kind === "collection" && (
          <>
            <button type="button" className="primary" onClick={() => onManage("collections")}>
              ไปที่ชุดเมนู
            </button>
            <button type="button" className="secondary" onClick={() => setSheet("scope")}>
              เปลี่ยนขอบเขต
            </button>
          </>
        )}
        {empty === "exclusions" && (
          <div className="row">
            <button type="button" className="secondary" onClick={() => setSheet("scope")}>
              เปลี่ยนขอบเขต
            </button>
            <button type="button" className="secondary" onClick={() => setSheet("exclusions")}>
              แก้สิ่งที่ไม่กิน
            </button>
          </div>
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
          onConfirm={(id, reasons) => void save(() => confirmSafe(db, id, reasons))}
          onUndo={(id) => void save(() => undoConfirmedSafe(db, id))}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "picker" && (
        <MenuPickerSheet
          menus={menus}
          pickedIds={settings.pickedMenuIds}
          onChange={(pickedMenuIds) => void save(() => saveSettings(db, { pickedMenuIds }))}
          onClose={closeToScope}
        />
      )}
      {sheet === "exclusions" && <ExclusionsSheet db={db} snapshot={snapshot} onClose={closeToScope} />}
    </div>
  );
}
