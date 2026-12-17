import { describe, expect, it } from 'vitest'
import { productById, products } from '../data/catalog'
import { copyLibrary } from '../data/copy'
import { defaultRules } from '../data/rules'
import { shoppers } from '../data/shoppers'
import { resolveCopy, templateCopy } from './copy'
import { evaluate } from './evaluate'
import { checkCopy, passes } from './guardrails'

const run = (id: string, page: Parameters<typeof evaluate>[1]) =>
  evaluate(
    shoppers.find((s) => s.id === id)!,
    page,
    defaultRules,
    products,
  )

describe('copy', () => {
  it('every approved variant passes the guardrails', () => {
    for (const entry of copyLibrary) {
      const product = productById.get(entry.key.split(':')[1])!
      for (const v of entry.variants.filter((x) => x.status === 'approved')) {
        const r = checkCopy(v, product)
        expect(passes(r), `${entry.key}/${v.id}/${v.lang}: ${r.filter((x) => !x.ok).map((x) => x.message)}`).toBe(true)
      }
    }
  })

  it('catches invented discounts and surveillance tone', () => {
    const bad = copyLibrary.find((e) => e.key.startsWith('browse_abandon'))!.variants.find((v) => v.id === 'c')!
    const failed = checkCopy(bad, productById.get('face-blush-petal')!)
      .filter((r) => !r.ok)
      .map((r) => r.rule)
    expect(failed).toContain('no-invented-offers')
    expect(failed).toContain('no-surveillance-tone')
  })

  it('never serves a pending variant', () => {
    const d = run('mia', 'face')
    const c = resolveCopy(d.match, productById.get(d.match!.productId), undefined, 'tr', copyLibrary, 'c')
    expect(c.variantId).toBe('a')
  })

  it('uses a template when no reviewed copy exists', () => {
    const c = resolveCopy({ caseId: 'replenishment', productId: 'face-found-w230', facts: {} }, productById.get('face-found-w230'), undefined, 'en', copyLibrary)
    expect(c.source).toBe('template')
    expect(c.headline).toContain('W230')
  })
})

describe('fallbacks', () => {
  it('serves the editorial banner when no case fits', () => {
    expect(resolveCopy(null, undefined, undefined, 'en', copyLibrary).source).toBe('editorial')
  })

  it('every template the engine can write passes the guardrails, in both languages', () => {
    for (const p of products)
      for (const caseId of ['tried_not_bought', 'post_delivery_complement', 'routine_gap', 'replenishment', 'browse_abandon'] as const)
        for (const lang of ['en', 'tr'] as const) {
          const paired = caseId === 'post_delivery_complement' || caseId === 'routine_gap'
          const anchor = paired ? products.find((x) => x.complements.includes(p.id)) : undefined
          if (paired && !anchor) continue
          const t = templateCopy(caseId, p, anchor, lang)
          const r = checkCopy({ ...t, lang }, p)
          expect(passes(r), `${caseId}:${p.id}:${lang}: ${r.filter((x) => !x.ok).map((x) => x.message)}`).toBe(true)
        }
  })
})
