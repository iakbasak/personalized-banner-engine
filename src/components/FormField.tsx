import { useId, useState, type ReactNode } from 'react'

/**
 * Labelled controls that change a value, one component per kind of value.
 * Guideline: design/components/FormField.md.
 */

/** Lays fields out in compact rows, each as wide as its control needs. */
export function Fields({ children }: { children: ReactNode }) {
  return <div className="fields">{children}</div>
}

/**
 * When a field says what is wrong: after the person leaves it, or at once when it opens with something wrong.
 * The message goes as soon as it is right.
 */
function useFieldError(problem: string | undefined) {
  const [told, setTold] = useState(!!problem)
  if (told && !problem) setTold(false)
  const id = useId()
  const message = told ? problem : undefined
  return {
    message,
    errorId: `${id}-error`,
    control: { 'aria-invalid': !!message, 'aria-describedby': message ? `${id}-error` : undefined, onBlur: () => setTold(!!problem) },
  }
}

/** Always there, so that a screen reader hears the message when it arrives. */
function FieldError({ id, children }: { id: string; children?: string }) {
  return (
    <span className="field__error" id={id} aria-live="polite">
      {children && (
        <>
          <span aria-hidden="true">✕</span>
          <span>{children}</span>
        </>
      )}
    </span>
  )
}

interface TextFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  /** The allowed length, with a counter. Typing never stops at it: the field says by how much the text is too long. */
  limit?: number
  /** What else is wrong with the value, as the way to fix it: "Write a headline." The field decides when to show it. */
  error?: string
  /** People may read the value but not change it here. Say next to it how it can be changed. */
  readOnly?: boolean
  multiline?: boolean
}
export function TextField({ label, value, onChange, limit, error, readOnly, multiline }: TextFieldProps) {
  const over = limit === undefined ? 0 : value.trim().length - limit
  const tooLong = over > 0 ? `${over} ${over === 1 ? 'character' : 'characters'} too long. Shorten it to ${limit}.` : undefined
  const field = useFieldError(readOnly ? undefined : (tooLong ?? error))
  const control = { ...field.control, value, readOnly }
  return (
    <div className="field">
      <label className="field__label">
        <span>
          {label}
          {limit !== undefined && (
            <small className="muted">
              {' '}
              {value.length}/{limit}
            </small>
          )}
        </span>
        {multiline ? <textarea rows={2} {...control} onChange={(e) => onChange(e.target.value)} /> : <input {...control} onChange={(e) => onChange(e.target.value)} />}
      </label>
      <FieldError id={field.errorId}>{field.message}</FieldError>
    </div>
  )
}

interface NumberFieldProps {
  label: string
  value: number
  /** Called only with a number inside the limits. Until then the last good value stays in use. */
  onChange: (value: number) => void
  /** Sits inside the field, so that number and unit read as one value: days, %. */
  unit: string
  min?: number
  /** Give it whenever there is one: the field then says "Use 0 to 90 days." by itself. */
  max?: number
}
export function NumberField({ label, value, onChange, unit, min = 0, max }: NumberFieldProps) {
  // What is typed while it can't be used yet. A new value from outside wins over it.
  const [typed, setTyped] = useState({ text: String(value), for: value })
  const text = typed.for === value ? typed.text : String(value)
  const withUnit = unit === '%' ? '%' : ` ${unit}`
  const problemIn = (s: string) => {
    const n = Number(s)
    if (s === '' || n < min || (max !== undefined && n > max)) return max === undefined ? `Use ${min}${withUnit} or more.` : `Use ${min} to ${max}${withUnit}.`
    return Number.isInteger(n) ? undefined : 'Use a whole number.'
  }
  const field = useFieldError(problemIn(text))
  return (
    <div className="field">
      <label className="field__label">
        <span>{label}</span>
        <span className="input-group">
          <input
            className="input-group__input"
            type="number"
            min={min}
            max={max}
            value={text}
            {...field.control}
            onChange={(e) => {
              const good = !problemIn(e.target.value)
              setTyped({ text: e.target.value, for: good ? +e.target.value : value })
              if (good) onChange(+e.target.value)
            }}
          />
          <span className="input-group__unit">{unit}</span>
        </span>
      </label>
      <FieldError id={field.errorId}>{field.message}</FieldError>
    </div>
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
