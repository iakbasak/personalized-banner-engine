import { useMemo } from 'react'
import type { Slide } from '../components/HeroSlider'
import { productById, products } from '../data/catalog'
import { resolveCopy } from '../engine/copy'
import { evaluate } from '../engine/evaluate'
import type { CaseMatch, PageContext, Shopper } from '../engine/types'
import { useStore } from './store'

/**
 * Everything a banner slot needs: the decision, its copy, and the slides
 * for the hero slider. Slide 1 is the winning case; a runner-up case that
 * also fits this page becomes slide 2; editorial slides fill the rest.
 */
export function useBanner(shopper: Shopper, page: PageContext) {
  const { rules, copy, lang } = useStore()
  return useMemo(() => {
    const decision = evaluate(shopper, page, rules, products)
    const copyFor = (m: CaseMatch | null) =>
      resolveCopy(m, m ? productById.get(m.productId) : undefined, m?.anchorProductId ? productById.get(m.anchorProductId) : undefined, lang, copy)
    const product = decision.match ? productById.get(decision.match.productId) : undefined
    const resolved = copyFor(decision.match)

    const slides: Slide[] = []
    if (decision.match) slides.push({ key: `case-${decision.match.caseId}`, match: decision.match, layout: decision.rule!.layout, copy: resolved })
    const runnerUp = decision.trace.find((t) => t.status === 'matched' && t.match)
    if (runnerUp?.match) {
      const rule = rules.find((r) => r.id === runnerUp.caseId)!
      slides.push({ key: `case-${runnerUp.caseId}`, match: runnerUp.match, layout: rule.layout, copy: copyFor(runnerUp.match) })
    }
    const fillers: Slide[] = [
      { key: 'ed-collection', match: null, layout: null, copy: copyFor(null), editorial: 'collection' },
      { key: 'ed-routine', match: null, layout: null, copy: copyFor(null), editorial: 'routine' },
    ]
    for (const f of fillers) if (slides.length < 3) slides.push(f)

    return { decision, product, copy: resolved, slides }
  }, [shopper, page, rules, copy, lang])
}
