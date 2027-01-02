/** Exactly one of two to six short options. Guideline: design/components/SegmentedControl.md. */
interface SegmentedControlProps<T extends string> {
  /** What is being chosen, for screen readers: "Date range". */
  label: string
  options: readonly { id: T; label: string; count?: number }[]
  value: T
  onChange: (id: T) => void
  /** `dark` only on the app bar. */
  ground?: 'light' | 'dark'
}

export function SegmentedControl<T extends string>({ label, options, value, onChange, ground = 'light' }: SegmentedControlProps<T>) {
  return (
    <div className={ground === 'dark' ? 'seg' : 'fseg'} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" className={ground === 'dark' && o.id === value ? 'is-active' : undefined} aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
          {o.label}
          {o.count !== undefined && (
            <>
              {' '}
              <span className="fseg__count">{o.count}</span>
            </>
          )}
        </button>
      ))}
    </div>
  )
}
