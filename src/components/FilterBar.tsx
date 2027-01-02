import { useState } from 'react'
import { filterProducts, type ProductFilter } from '../data/productFilter'
import { kindLabel, t } from '../data/storeText'
import type { Lang, Product } from '../engine/types'
import { Icon } from './Icon'

interface FilterBarProps {
  /** Every product on the page, before filtering. The product types come from it. */
  products: Product[]
  value: ProductFilter
  onChange: (next: ProductFilter) => void
  lang: Lang
}

/** Filter, active filter, count and sort above a product grid. Guideline: design/components/FilterBar.md. */
export function FilterBar({ products, value, onChange, lang }: FilterBarProps) {
  const [open, setOpen] = useState(false)
  const { kind, tryOnOnly, sort } = value
  const set = (patch: Partial<ProductFilter>) => onChange({ ...value, ...patch })
  const kinds = [...new Set(products.map((p) => p.kind))]
  const count = filterProducts(products, value).length
  const name = (k: string) => kindLabel[k]?.[lang] ?? k

  return (
    <section className="wrap toolbar">
      <button className={`filter-btn ${open || tryOnOnly ? 'is-on' : ''}`} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h10M18 7h2M4 17h4M12 17h8M16 4v6M10 14v6" />
        </svg>
        {t.filter[lang]}
      </button>
      {kind && (
        <button className="chip-active" onClick={() => set({ kind: null })} aria-label={`${t.clear[lang]}: ${name(kind)}`}>
          {name(kind)}
          <Icon d="M6 6l12 12M18 6L6 18" size={14} />
        </button>
      )}
      <div className="toolbar__right">
        <span aria-live="polite">
          {count} {(count === 1 ? t.countOne : t.count)[lang]}
        </span>
        <label className="sort">
          {t.sortBy[lang]}
          <select value={sort} onChange={(e) => set({ sort: e.target.value as ProductFilter['sort'] })}>
            <option value="featured">{t.featured[lang]}</option>
            <option value="up">{t.priceUp[lang]}</option>
            <option value="down">{t.priceDown[lang]}</option>
          </select>
        </label>
      </div>
      {open && (
        <div className="filter-panel">
          <div className="filter-panel__types" role="group" aria-label={t.type[lang]}>
            {kinds.map((k) => (
              <button key={k} className={kind === k ? 'is-on' : ''} aria-pressed={kind === k} onClick={() => set({ kind: kind === k ? null : k })}>
                {name(k)}
              </button>
            ))}
          </div>
          <label>
            <input type="checkbox" checked={tryOnOnly} onChange={(e) => set({ tryOnOnly: e.target.checked })} />
            {t.tryOnTab[lang]}
          </label>
          {(tryOnOnly || kind) && (
            <button className="link" onClick={() => set({ kind: null, tryOnOnly: false })}>
              {t.clear[lang]}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
