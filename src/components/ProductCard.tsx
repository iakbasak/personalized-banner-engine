import type { ReactNode } from 'react'
import { productImage, products } from '../data/catalog'
import { kindLabel, t } from '../data/storeText'
import type { Lang, Product } from '../engine/types'
import { EmptyState } from './EmptyState'
import { Price } from './Price'

interface ProductCardProps {
  product: Product
  lang: Lang
  /** Called when the shopper presses Add to bag. Leave it out for a picture of a card, as in admin thumbnails. */
  onAdd?: (productId: string) => void
}

/** The product tile in every grid. Guideline: design/components/ProductCard.md. */
export function ProductCard({ product: p, lang, onAdd }: ProductCardProps) {
  const siblings = products.filter((x) => x.title === p.title)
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
        <h2 className="card__title">{p.title}</h2>
        <p className="card__price">
          <Price p={p} />
        </p>
        <div className="card__swatches" role="img" aria-label={`${siblings.length > 1 ? 'Shades' : 'Shade'}: ${siblings.map((x) => x.shade.name).join(', ')}`} title={p.shade.name}>
          {siblings
            .sort((a, b) => Number(b.id === p.id) - Number(a.id === p.id))
            .map((x) => (
              <i key={x.id} className={x.id === p.id ? 'is-on' : ''} style={{ background: x.shade.hex }} />
            ))}
        </div>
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
  /** What to say when a filter leaves nothing. */
  empty?: string
  /** One quiet Button under it, such as Clear filters. */
  emptyAction?: ReactNode
}

/** ProductCards in the store's grid: four across on desktop, three under 1100px, two on a phone. */
export function ProductGrid({ list, lang, promo = null, onAdd, empty, emptyAction }: ProductGridProps) {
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
        <ProductCard key={p.id} product={p} lang={lang} onAdd={onAdd} />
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
