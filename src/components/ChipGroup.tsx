type Props<T> = { label: string; options: (readonly [T, string])[]; selected: T[]; onToggle: (value: T) => void };

export function ChipGroup<T extends string | number>({ label, options, selected, onToggle }: Props<T>) {
  return (
    <div className="field" role="group" aria-label={label}>
      <h3>{label}</h3>
      <div className="choices">
        {options.map(([value, text]) => (
          <button
            key={value}
            type="button"
            className="choice"
            aria-pressed={selected.includes(value)}
            onClick={() => onToggle(value)}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
