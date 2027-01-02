import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'

export interface SelectOption<T extends string> {
  id: T
  label: string
  /** A colour shown before the label, for shades. */
  swatch?: string
  /** A few muted words after it, such as Sold out. The option can still be picked. */
  note?: string
}

interface SelectProps<T extends string> {
  /** Names the choice. */
  label: string
  options: SelectOption<T>[]
  value: T
  onChange: (value: T) => void
  /** `inline` reads as part of a line, with its label before it. `field` is a full-width pill, its label for screen readers only. `form` has its label above, for SelectField. */
  variant?: 'inline' | 'field' | 'form'
}

/** One choice from a list that opens, in Mavera's own look on every system. Guideline: design/components/Select.md. */
export function Select<T extends string>({ label, options, value, onChange, variant = 'inline' }: SelectProps<T>) {
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const typed = useRef({ text: '', when: 0 })
  const id = useId()
  const current = options.findIndex((o) => o.id === value)
  const chosen = options[current]

  const show = (index = current) => {
    setAt(index)
    setOpen(true)
  }
  const pick = (index: number) => {
    setOpen(false)
    if (index !== current) onChange(options[index].id)
  }

  // It opens where there is more room, and never past the edge of the window
  useLayoutEffect(() => {
    if (!open) return
    const gap = 12
    const { top, bottom } = root.current!.querySelector('button')!.getBoundingClientRect()
    const [under, over] = [innerHeight - bottom - gap, top - gap]
    const up = list.current!.offsetHeight > under && over > under
    list.current!.classList.toggle('is-up', up)
    // It hangs from the right edge of its control, and from the left one where there is no room
    if (list.current!.getBoundingClientRect().left < 0) list.current!.style.inset = up ? 'auto auto 100% 0' : '100% auto auto 0'
    list.current!.style.maxHeight = `min(var(--panel-min), ${Math.round(up ? over : under)}px)`
  }, [open])
  useLayoutEffect(() => {
    if (open) list.current!.children[at].scrollIntoView({ block: 'nearest' })
  }, [open, at])
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !root.current!.contains(e.target as Node) && setOpen(false)
    addEventListener('pointerdown', onDown)
    return () => removeEventListener('pointerdown', onDown)
  }, [open])

  const onKey = (e: KeyboardEvent) => {
    const last = options.length - 1
    const next = { ArrowDown: Math.min(at + 1, last), ArrowUp: Math.max(at - 1, 0), Home: 0, End: last }[e.key]
    if (next !== undefined) {
      e.preventDefault()
      if (open) setAt(next)
      else show()
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (open) pick(at)
      else show()
    } else if (e.key === 'Escape' && open) {
      e.stopPropagation()
      setOpen(false)
    } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
      // Typing goes to the first option that starts with what was typed
      const now = Date.now()
      typed.current = { text: (now - typed.current.when < 700 ? typed.current.text : '') + e.key.toLowerCase(), when: now }
      const hit = options.findIndex(
        (o) =>
          o.label
            .toLowerCase()
            .replace(/^\w?\d+ /, '')
            .startsWith(typed.current.text) || o.label.toLowerCase().startsWith(typed.current.text),
      )
      if (hit >= 0) show(hit)
    }
  }

  const swatch = (o: SelectOption<T>) => o.swatch && <i className="select__swatch" style={{ background: o.swatch }} />
  const labelLook = variant === 'field' ? 'sr-only' : 'select__label'
  return (
    <div className={`select select--${variant}`} ref={root}>
      <span id={`${id}-label`} className={labelLook}>
        {label}
      </span>
      <div className="select__anchor">
        <button
          type="button"
          role="combobox"
          className="select__toggle"
          aria-labelledby={`${id}-label`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? `${id}-list` : undefined}
          aria-activedescendant={open ? `${id}-${at}` : undefined}
          onClick={() => (open ? setOpen(false) : show())}
          onKeyDown={onKey}
          onBlur={() => setOpen(false)}
        >
          {swatch(chosen)}
          <span className="select__value">{chosen.label}</span>
          <svg className="select__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 9l7 7 7-7" />
          </svg>
        </button>
        {open && (
          // A press must not take focus from the button
          <ul ref={list} className="select__list" role="listbox" id={`${id}-list`} aria-labelledby={`${id}-label`} onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()}>
            {options.map((o, i) => (
              <li
                key={o.id}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === current}
                className={i === at ? 'select__option is-at' : 'select__option'}
                onPointerMove={() => i !== at && setAt(i)}
                onClick={() => pick(i)}
              >
                {swatch(o)}
                <span>{o.label}</span>
                {o.note && <small>{o.note}</small>}
                {i === current && (
                  <svg className="select__check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
