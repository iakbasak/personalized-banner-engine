/**
 * Multi-select as a row of checkable chips. Each chip is a real checkbox, so it
 * reads and works as one; a check mark shows which are on. Use it wherever
 * several options can be on at once; a SegmentedControl is for one of many.
 */
export function ChoiceChips<T extends string>({
  options,
  value,
  onChange,
  label,
  allLabel,
}: {
  options: { id: T; label: string }[]
  value: T[]
  onChange: (next: T[]) => void
  label: string
  /** Optional first chip that clears the selection ("All"). */
  allLabel?: string
}) {
  const toggle = (id: T) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id])
  return (
    <div className="choices" role="group" aria-label={label}>
      {allLabel && (
        <label className="choice">
          <input className="choice__input" type="checkbox" checked={value.length === 0} onChange={() => onChange([])} />
          <span className="choice__chip">
            <Check />
            {allLabel}
          </span>
        </label>
      )}
      {options.map((o) => (
        <label className="choice" key={o.id}>
          <input className="choice__input" type="checkbox" checked={value.includes(o.id)} onChange={() => toggle(o.id)} />
          <span className="choice__chip">
            <Check />
            {o.label}
          </span>
        </label>
      ))}
    </div>
  )
}

const Check = () => (
  <svg className="choice__check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)
