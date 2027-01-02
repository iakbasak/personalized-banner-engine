import type { ReactNode } from 'react'

/**
 * Labelled controls that change a value, one component per kind of value.
 * Guideline: design/components/FormField.md.
 */

/** Lays fields out in compact rows, each as wide as its control needs. */
export function Fields({ children }: { children: ReactNode }) {
  return <div className="fields">{children}</div>
}

interface TextFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  /** Shows how much of the allowed length is used. It informs; it does not stop typing. */
  limit?: number
  /** People may read the value but not change it here. Say next to it how it can be changed. */
  readOnly?: boolean
  multiline?: boolean
}
export function TextField({ label, value, onChange, limit, readOnly, multiline }: TextFieldProps) {
  return (
    <label className="field">
      <span>
        {label}
        {limit !== undefined && (
          <small className="muted">
            {' '}
            {value.length}/{limit}
          </small>
        )}
      </span>
      {multiline ? (
        <textarea rows={2} value={value} readOnly={readOnly} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input value={value} readOnly={readOnly} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  )
}

interface NumberFieldProps {
  label: string
  value: number
  onChange: (value: number) => void
  /** Sits inside the field, so that number and unit read as one value: days, %. */
  unit: string
  min?: number
  max?: number
}
export function NumberField({ label, value, onChange, unit, min = 0, max }: NumberFieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <span className="input-group">
        <input className="input-group__input" type="number" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} />
        <span className="input-group__unit">{unit}</span>
      </span>
    </label>
  )
}

interface RangeFieldProps {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
}
export function RangeField({ label, value, onChange, min = 0, max = 100 }: RangeFieldProps) {
  return (
    <label className="field field--range">
      <span>{label}</span>
      <div className="field__row">
        <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} />
        <output>{value}</output>
      </div>
    </label>
  )
}

interface SelectFieldProps<T extends string> {
  label: string
  options: { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
}
/** Exactly one of many, or of a few with long labels. For a few short ones that change the view: SegmentedControl. */
export function SelectField<T extends string>({ label, options, value, onChange }: SelectFieldProps<T>) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

/** A visible label over a control that brings its own, such as ChoiceChips. */
export function FieldGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="field">
      <legend>{label}</legend>
      {children}
    </fieldset>
  )
}

interface SwitchProps {
  /** What it switches, for screen readers: "Personalisation for Emma". The visible word is always On or Off. */
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}
/** One setting, on or off, that takes effect at once. */
export function Switch({ label, checked, onChange }: SwitchProps) {
  return (
    <label className="switch">
      <input type="checkbox" role="switch" aria-label={label} checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden="true">{checked ? 'On' : 'Off'}</span>
    </label>
  )
}

/** Narrows a view to one kind of thing, in a FilterRow: "Personalised only". */
export function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}
