import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState } from "react";
import { RandomIcon, SettingsIcon } from "./components/icons";
import type { AppDatabase } from "./data/db";
import { loadSnapshot } from "./data/snapshot";
import type { Rng } from "./domain/types";
import { RandomScreen } from "./features/random/RandomScreen";
import { newSession } from "./features/random/session";
import { SettingsScreen } from "./features/settings/SettingsScreen";

const TABS = [
  { id: "random", label: "สุ่ม", Icon: RandomIcon },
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
  const theme = snapshot?.settings.theme;

  useEffect(() => {
    if (theme) document.documentElement.dataset.theme = theme;
  }, [theme]);

  if (!snapshot) return <Message text="กำลังเตรียมเมนู" />;
  return (
    <div className="app">
      <main>
        {tab === "random" ? (
          <RandomScreen db={db} snapshot={snapshot} session={session} onSession={setSession} rng={rng} now={now} />
        ) : (
          <SettingsScreen db={db} theme={snapshot.settings.theme} />
        )}
      </main>
      <nav className="tabs" aria-label="เมนูหลัก">
        {TABS.map(({ id, label, Icon }) => (
          <button key={id} type="button" aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)}>
            <Icon />
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
