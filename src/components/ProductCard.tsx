import type { ReactNode } from 'react'
import { productImage } from '../data/catalog'
import { s } from '../data/productText'
import { shadesOf } from '../data/shades'
import { kindLabel, t } from '../data/storeText'
import type { Lang, Product } from '../engine/types'
import { EmptyState } from './EmptyState'
import { Price } from './Price'

interface ProductCardProps {
  product: Product
  lang: Lang
  /** Called when the shopper presses Add to bag. Leave it out for a picture of a card, as in admin thumbnails. */
  onAdd?: (productId: string) => void
  /** The address of its page. Leave it out with onAdd. */
  href?: string
}

/** The product tile in every grid. Guideline: design/components/ProductCard.md. */
export function ProductCard({ product: p, lang, onAdd, href }: ProductCardProps) {
  // Its own shade first
  const shades = [...shadesOf(p)].sort((a, b) => Number(b.name === p.shade.name) - Number(a.name === p.shade.name))
  return (
    <li className="card">
      <div className="card__media">
        <img src={productImage(p.id)} alt="" loading="lazy" />
        {onAdd && (
          <button className="card__add" onClick={() => onAdd(p.id)}>
            {t.addToBag[lang]}
            <span className="sr-only">: {p.title}</span>
          </button>
        )}
      </div>
      <div className="card__text">
        <p className="card__cat">{kindLabel[p.kind]?.[lang] ?? p.kind}</p>
        <h2 className="card__title">
          {href ? (
            <a className="card__link" href={href}>
              {p.title}
            </a>
          ) : (
            p.title
          )}
        </h2>
        <p className="card__price">
          <Price p={p} />
        </p>
        {shades.length > 0 && (
          <div className="card__swatches" role="img" aria-label={`${shades.length} ${s.shades[lang]}`}>
            {shades.slice(0, 5).map((x, i) => (
              <i key={x.id} className={i === 0 ? 'is-on' : ''} style={{ background: x.hex }} />
            ))}
            {shades.length > 5 && <span>+{shades.length - 5}</span>}
          </div>
        )}
      </div>
    </li>
  )
}

interface ProductGridProps {
  list: Product[]
  lang: Lang
  /** The vertical PersonalisedBanner, in the first cell. */
  promo?: ReactNode
  onAdd?: (productId: string) => void
  /** The address of a product's page. */
  productHref?: (productId: string) => string
  /** What to say when a filter leaves nothing. */
  empty?: string
  /** One quiet Button under it, such as Clear filters. */
  emptyAction?: ReactNode
}

/** ProductCards in the store's grid: four across on desktop, three under 1100px, two on a phone. */
export function ProductGrid({ list, lang, promo = null, onAdd, productHref, empty, emptyAction }: ProductGridProps) {
  const nothing = !list.length && empty && (
    <div className="wrap">
      <EmptyState action={emptyAction}>{empty}</EmptyState>
    </div>
  )
  if (nothing && !promo) return nothing
  const grid = (
    <ul className="wrap grid">
      {promo && <li className="promo-cell">{promo}</li>}
      {list.map((p) => (
        <ProductCard key={p.id} product={p} lang={lang} onAdd={onAdd} href={productHref?.(p.id)} />
      ))}
    </ul>
  )
  return nothing ? (
    <>
      {grid}
      {nothing}
    </>
  ) : (
    grid
  )
}
