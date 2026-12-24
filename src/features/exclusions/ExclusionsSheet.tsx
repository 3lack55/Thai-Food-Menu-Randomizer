import { BottomSheet } from "../../components/BottomSheet";
import type { AppDatabase } from "../../data/db";
import type { Snapshot } from "../../data/snapshot";
import { ExclusionEditor } from "./ExclusionEditor";

export function ExclusionsSheet({ db, snapshot, onClose }: { db: AppDatabase; snapshot: Snapshot; onClose: () => void }) {
  return (
    <BottomSheet title="ไม่กินสิ่งนี้" onClose={onClose}>
      <ExclusionEditor db={db} exclusions={snapshot.settings.exclusions} customNames={snapshot.customNames} />
    </BottomSheet>
  );
}
