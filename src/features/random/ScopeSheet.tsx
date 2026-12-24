import { BottomSheet } from "../../components/BottomSheet";
import type { Collection } from "../../domain/types";
import type { ScopeChoice } from "./session";

type Props = {
  scope: ScopeChoice;
  collections: Collection[];
  pickedCount: number;
  onChange: (scope: ScopeChoice) => void;
  onPickMenus: () => void;
  onClose: () => void;
};

export function ScopeSheet({ scope, collections, pickedCount, onChange, onPickMenus, onClose }: Props) {
  const option = (label: string, choice: ScopeChoice, checked: boolean) => (
    <label key={choice.kind === "collection" ? `collection-${choice.id}` : choice.kind} className="option">
      <input type="radio" name="scope" checked={checked} onChange={() => onChange(choice)} />
      {label}
    </label>
  );

  return (
    <BottomSheet title="สุ่มจากไหน" onClose={onClose}>
      {option("ทุกเมนู", { kind: "all" }, scope.kind === "all")}
      {collections.map(({ id, name, menuIds }) =>
        option(`ชุด ${name} (${menuIds.length} เมนู)`, { kind: "collection", id }, scope.kind === "collection" && scope.id === id),
      )}
      {option(`เลือกเอง (${pickedCount} เมนู)`, { kind: "picked" }, scope.kind === "picked")}
      {scope.kind === "picked" && (
        <button type="button" className="secondary" onClick={onPickMenus}>
          เลือกเมนู
        </button>
      )}
    </BottomSheet>
  );
}
