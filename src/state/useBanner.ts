import { useMemo } from 'react'
import { productById, products } from '../data/catalog'
import { resolveCopy } from '../engine/copy'
import { evaluate } from '../engine/evaluate'
import type { PageContext, Shopper } from '../engine/types'
import { useStore } from './store'

/** Everything a banner slot needs: the decision, its copy, and the products involved. */
export function useBanner(shopper: Shopper, page: PageContext) {
  const { rules, copy, lang } = useStore()
  return useMemo(() => {
    const decision = evaluate(shopper, page, rules, products)
    const product = decision.match ? productById.get(decision.match.productId) : undefined
    const anchor = decision.match?.anchorProductId ? productById.get(decision.match.anchorProductId) : undefined
    const resolved = resolveCopy(decision.match, product, anchor, lang, copy)
    return { decision, product, anchor, copy: resolved }
  }, [shopper, page, rules, copy, lang])
}
