import { useEffect, useRef, useState } from 'react'
import { BEST_SELLERS, productById, productImage, products } from '../data/catalog'
import { searchProducts } from '../data/productSearch'
import { s } from '../data/productText'
import { kindLabel, t } from '../data/storeText'
import type { Lang } from '../engine/types'
import { EmptyState } from './EmptyState'
import { Icon } from './Icon'
import { icons } from './icons'
import { Price } from './Price'

interface SearchPanelProps {
  lang: Lang
  /** The address of a product's page. */
  productHref: (productId: string) => string
  onClose: () => void
}

/** Search for the store: a field under the header, and the products that fit as people type. Guideline: design/components/SearchPanel.md. */
export function SearchPanel({ lang, productHref, onClose }: SearchPanelProps) {
  const [query, setQuery] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const found = searchProducts(products, query, lang)
  const typed = query.trim() !== ''
  const list = typed ? found.slice(0, 8) : BEST_SELLERS.slice(0, 4).map((id) => productById.get(id)!)

  useEffect(() => {
    input.current!.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="search-panel" role="search">
      <div className="wrap search-panel__inner">
        <div className="search-panel__bar">
          <Icon d={icons.search} />
          <input ref={input} className="search-panel__input" aria-label={s.search[lang]} placeholder={s.search[lang]} value={query} onChange={(e) => setQuery(e.target.value)} />
          <button className="search-panel__close" aria-label={s.close[lang]} onClick={onClose}>
            <Icon d="M6 6l12 12M18 6L6 18" />
          </button>
        </div>
        <p className="search-panel__count" aria-live="polite">
          {!typed ? s.popular[lang] : `${found.length} ${found.length === 1 ? t.countOne[lang] : t.count[lang]}`}
        </p>
        {typed && !found.length ? (
          <EmptyState>{s.noResult[lang]}</EmptyState>
        ) : (
          <ul className="search-panel__list">
            {list.map((p) => (
              <li key={p.id}>
                <a className="search-hit" href={productHref(p.id)} onClick={onClose}>
                  <span className="search-hit__media">
                    <img src={productImage(p.id)} alt="" />
                  </span>
                  <span className="search-hit__text">
                    <small>
                      {kindLabel[p.kind]?.[lang] ?? p.kind}, {p.shade.name}
                    </small>
                    <strong>{p.title}</strong>
                    <Price p={p} />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
