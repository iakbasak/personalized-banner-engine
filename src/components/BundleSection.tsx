import type { CSSProperties } from 'react'
import { productById, productImage } from '../data/catalog'
import { kindLabel, t, usd } from '../data/storeText'
import { bannerPalette } from '../engine/color'
import type { Lang, Shopper } from '../engine/types'
import { Button } from './Button'
import { Price } from './Price'

const ROUTINE = ['prep-primer', 'prep-powder', 'prep-spray']

/**
 * Shop the routine (BundleSection). Personal touch: steps the shopper already
 * owns are marked and left out of the bag total.
 */
export function BundleSection({ shopper, lang, onAdd }: { shopper: Shopper; lang: Lang; onAdd: (productIds: string[]) => void }) {
  const owned = new Set(shopper.consent ? shopper.orders.flatMap((o) => o.items) : [])
  const items = ROUTINE.map((id) => productById.get(id)!)
  const missing = items.filter((p) => !owned.has(p.id))
  const total = missing.reduce((n, p) => n + p.price, 0)
  const pal = bannerPalette(productById.get('face-blush-petal')!)
  const spots = [
    { left: '24%', top: '30%' },
    { left: '58%', top: '42%' },
    { left: '84%', top: '24%' },
  ]

  return (
    <section className="wrap bundle">
      <div className="bundle__media" style={{ '--bn-deep': pal.deep, '--bn-glow': pal.glow } as CSSProperties}>
        {items.map((p, i) => (
          <img key={p.id} className={`bundle__shot bundle__shot--${i}`} src={productImage(p.id)} alt="" />
        ))}
        {items.map((p, i) => (
          <span key={p.id} className="bundle__spot" style={spots[i]} aria-hidden="true">
            {i + 1}
          </span>
        ))}
      </div>
      <div className="bundle__list">
        <p className="eyebrow">{t.setEyebrow[lang]}</p>
        <h2>{t.setTitle[lang]}</h2>
        <ol>
          {items.map((p, i) => (
            <li key={p.id} className={owned.has(p.id) ? 'is-owned' : ''}>
              <span className="bundle__num">{i + 1}</span>
              <span className="bundle__thumb">
                <img src={productImage(p.id)} alt="" />
              </span>
              <span className="bundle__name">
                {p.title}
                <small>{owned.has(p.id) ? t.owned[lang] : (kindLabel[p.kind]?.[lang] ?? p.kind)}</small>
              </span>
              <Price p={p} className="bundle__price" />
            </li>
          ))}
        </ol>
        <Button variant="storefront" size="large" disabled={!missing.length} onClick={() => onAdd(missing.map((p) => p.id))}>
          {missing.length === items.length ? t.addAll[lang] : t.addMissing[lang]}, {usd(total)}
        </Button>
      </div>
    </section>
  )
}
