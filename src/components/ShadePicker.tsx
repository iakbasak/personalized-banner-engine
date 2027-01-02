import { useId } from 'react'
import { s } from '../data/productText'
import type { Shade } from '../data/shades'
import type { Lang } from '../engine/types'
import { Select } from './Select'

interface ShadePickerProps {
  /** Two or more. Sold-out ones stay in the list: people look for them by name. */
  shades: Shade[]
  value: Shade
  onChange: (shade: Shade) => void
  lang: Lang
}

/** The shades of one product: every colour at once, and the same choice by name under it. Guideline: design/components/ShadePicker.md. */
export function ShadePicker({ shades, value, onChange, lang }: ShadePickerProps) {
  const name = useId()
  return (
    <div className="shades">
      <fieldset className="shades__grid">
        <legend className="sr-only">{s.shade[lang]}</legend>
        {shades.map((x) => (
          <label key={x.id} className={x.soldOut ? 'shades__one is-out' : 'shades__one'} title={x.name}>
            <input type="radio" name={name} checked={x.id === value.id} onChange={() => onChange(x)} />
            <i style={{ background: x.hex }} />
            <span className="sr-only">
              {x.name}
              {x.soldOut && `, ${s.soldOut[lang].toLocaleLowerCase(lang)}`}
            </span>
          </label>
        ))}
      </fieldset>
      <Select
        variant="field"
        label={s.shadeByName[lang]}
        options={shades.map((x) => ({ id: x.id, label: x.name, swatch: x.hex, note: x.soldOut ? s.soldOut[lang] : undefined }))}
        value={value.id}
        onChange={(id) => onChange(shades.find((x) => x.id === id)!)}
      />
      <p className="shades__note" aria-live="polite">
        {value.note[lang]}
      </p>
    </div>
  )
}
