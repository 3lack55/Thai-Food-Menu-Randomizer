import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState } from "react";
import { applyAppearance } from "./appearance";
import { CollectionsIcon, MenusIcon, RandomIcon, SettingsIcon } from "./components/icons";
import { SaveNotice, SaveProvider } from "./components/save";
import type { AppDatabase } from "./data/db";
import { loadSnapshot } from "./data/snapshot";
import type { Rng } from "./domain/types";
import { CollectionsScreen } from "./features/collections/CollectionsScreen";
import { WelcomeScreen } from "./features/exclusions/WelcomeScreen";
import { InstallScreen, shouldInstall } from "./features/install/InstallScreen";
import { MenusScreen } from "./features/menus/MenusScreen";
import { useMotion } from "./features/random/motion";
import { RandomScreen } from "./features/random/RandomScreen";
import { forgetMeal, newSession, setScope } from "./features/random/session";
import { SettingsScreen } from "./features/settings/SettingsScreen";

const TABS = [
  { id: "random", label: "สุ่ม", Icon: RandomIcon },
  { id: "menus", label: "เมนู", Icon: MenusIcon },
  { id: "collections", label: "ชุด", Icon: CollectionsIcon },
  { id: "settings", label: "ตั้งค่า", Icon: SettingsIcon },
] as const;

export function Message({ text }: { text: string }) {
  return (
    <main className="message">
      <p>{text}</p>
    </main>
  );
}

export function App({ db, rng = Math.random, now = Date.now }: { db: AppDatabase; rng?: Rng; now?: () => number }) {
  const snapshot = useLiveQuery(() => loadSnapshot(db), [db]);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("random");
  // อยู่เหนือแท็บ สลับแท็บกลางรอบแล้วผลและจำนวนครั้งที่ขอใหม่ยังอยู่
  const [session, setSession] = useState(newSession);
  // สิทธิ์ใช้เซนเซอร์อยู่เหนือแท็บเช่นกัน จะได้ไม่ต้องแตะเปิดใหม่
  const motion = useMotion();
  // ไม่ต้องจำลงเครื่อง ตอบหน้าถามแล้วหน้าแนะนำติดตั้งไม่ขึ้นอีก
  const [skippedInstall, setSkippedInstall] = useState(false);
  const theme = snapshot?.settings.theme;
  const dark = snapshot?.settings.darkMode ?? false;

  useEffect(() => {
    if (theme) applyAppearance(theme, dark);
  }, [theme, dark]);

  if (!snapshot) return <Message text="กำลังเตรียมเมนู" />;
  return (
    <SaveProvider>
      {snapshot.settings.onboarded ? (
        <div className="app">
          {/* แต่ละแท็บเริ่มที่ด้านบน ไม่รับตำแหน่งเลื่อนของแท็บก่อน */}
          <main key={tab}>
            {tab === "random" && (
              <RandomScreen
                db={db}
                snapshot={snapshot}
                session={session}
                onSession={setSession}
                rng={rng}
                now={now}
                onManage={setTab}
                motion={motion}
              />
            )}
            {tab === "menus" && <MenusScreen db={db} snapshot={snapshot} />}
            {tab === "collections" && (
              <CollectionsScreen
                db={db}
                snapshot={snapshot}
                // เลือกชุดให้อย่างเดียว ผู้ใช้แตะสุ่มเอง
                onRandomFrom={(id) => {
                  setSession((current) => setScope(current, { kind: "collection", id }));
                  setTab("random");
                }}
              />
            )}
            {tab === "settings" && (
              <SettingsScreen
                db={db}
                snapshot={snapshot}
                motion={motion}
                onMealDeleted={(mealId) => setSession((current) => forgetMeal(current, mealId))}
                now={now}
                onRestored={() => setSession(newSession())}
              />
            )}
          </main>
          <SaveNotice />
          <nav className="tabs" aria-label="เมนูหลัก">
            {TABS.map(({ id, label, Icon }) => (
              <button key={id} type="button" aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)}>
                <Icon />
                {label}
              </button>
            ))}
          </nav>
        </div>
      ) : shouldInstall() && !skippedInstall ? (
        <InstallScreen db={db} theme={snapshot.settings.theme} onSkip={() => setSkippedInstall(true)} />
      ) : (
        <WelcomeScreen db={db} snapshot={snapshot} />
      )}
    </SaveProvider>
  );
}
