import { BottomSheet } from "../../components/BottomSheet";
import { useSave } from "../../components/save";
import type { AppDatabase } from "../../data/db";
import { deleteMeal } from "../../data/snapshot";
import type { HistoryEntry } from "../../domain/types";

type Props = { db: AppDatabase; history: HistoryEntry[]; onDeleted: (mealId: string) => void; onClose: () => void };

const dateText = (time: number) =>
  new Date(time).toLocaleDateString("th-TH", { weekday: "short", day: "numeric", month: "short", year: "2-digit" });

export function HistorySheet({ db, history, onDeleted, onClose }: Props) {
  const save = useSave();
  const remove = async (id: string) => {
    if (await save(() => deleteMeal(db, id))) onDeleted(id);
  };

  return (
    <BottomSheet title="ประวัติ" onClose={onClose}>
      {history.length === 0 ? (
        <p className="note">ยังไม่มีประวัติ กด "เอาอันนี้" หลังสุ่มแล้วมื้อนั้นจะอยู่ที่นี่</p>
      ) : (
        <ul className="menu-list" aria-label="มื้อที่บันทึกไว้">
          {history
            .toSorted((a, b) => b.eatenAt - a.eatenAt)
            .map(({ id, label, eatenAt }) => (
              <li key={id}>
                <div>
                  <strong>{label}</strong>
                  <p>{dateText(eatenAt)}</p>
                </div>
                <button
                  type="button"
                  className="secondary"
                  aria-label={`ลบ ${label} ${dateText(eatenAt)}`}
                  onClick={() => void remove(id)}
                >
                  ลบ
                </button>
              </li>
            ))}
        </ul>
      )}
    </BottomSheet>
  );
}
