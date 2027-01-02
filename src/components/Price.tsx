import { usd } from '../data/storeText'
import type { Product } from '../engine/types'

/** Sale price with the old price struck through before it. */
export function Price({ p, className }: { p: Product; className?: string }) {
  return (
    <span className={`price ${className ?? ''}`}>
      {p.compareAt && <s className="price__was">{usd(p.compareAt)}</s>}
      <span className={p.compareAt ? 'price__now is-sale' : 'price__now'}>{usd(p.price)}</span>
    </span>
  )
}
