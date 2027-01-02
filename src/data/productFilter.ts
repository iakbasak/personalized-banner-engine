import type { Product } from '../engine/types'

/** What the shopper asked for. `kind` is a product type, such as lipstick; null shows every type. */
export interface ProductFilter {
  kind: string | null
  tryOnOnly: boolean
  sort: 'featured' | 'up' | 'down'
}
export const noFilter: ProductFilter = { kind: null, tryOnOnly: false, sort: 'featured' }

/** Applies a filter to a list of products. `featured` keeps the order the list came in. */
export function filterProducts(list: Product[], { kind, tryOnOnly, sort }: ProductFilter): Product[] {
  const shown = list.filter((p) => (!tryOnOnly || p.tryOn) && (!kind || p.kind === kind))
  return sort === 'featured' ? shown : shown.sort((a, b) => (sort === 'up' ? a.price - b.price : b.price - a.price))
}
