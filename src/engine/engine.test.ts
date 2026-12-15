import { describe, expect, it } from 'vitest'
import { products, productById } from '../data/catalog'
import { copyLibrary } from '../data/copy'
import { defaultRules } from '../data/rules'
import { shoppers } from '../data/shoppers'
import { resolveCopy } from './copy'
import { evaluate } from './evaluate'
import { checkCopy, passes } from './guardrails'
import type { CaseRule } from './types'

const shopper = (id: string) => shoppers.find((s) => s.id === id)!
const run = (id: string, page: Parameters<typeof evaluate>[1] = 'home', rules: CaseRule[] = defaultRules) =>
  evaluate(shopper(id), page, rules, products)

describe('case selection', () => {
  it.each([
    ['ayse', 'lips', 'tried_not_bought', 'lip-velvet-007'],
    ['zeynep', 'eyes', 'post_delivery_complement', 'eye-liner-ink'],
    ['elif', 'skincare', 'routine_gap', 'skin-toner-rose'],
    ['derya', 'face', 'replenishment', 'face-found-n120'],
    ['selin', 'face', 'browse_abandon', 'face-blush-petal'],
  ] as const)('%s on %s gets %s', (id, page, caseId, productId) => {
    const d = run(id, page)
    expect(d.match?.caseId).toBe(caseId)
    expect(d.match?.productId).toBe(productId)
  })

  it('falls back when the shopper has not consented', () => {
    const d = run('merve')
    expect(d.match).toBeNull()
    expect(d.trace.every((t) => t.status === 'no-consent')).toBe(true)
  })

  it('falls back for a first-time visitor', () => {
    expect(run('guest').match).toBeNull()
  })

  it('does not show a lipstick on the eyes page', () => {
    const d = run('ayse', 'eyes')
    expect(d.match).toBeNull()
    expect(d.trace.find((t) => t.caseId === 'tried_not_bought')?.status).toBe('not-on-this-page')
  })

  it('respects cooldowns', () => {
    const rules = defaultRules.map((r) => (r.id === 'replenishment' ? { ...r, cooldownDays: 14 } : r))
    const d = run('derya', 'face', rules)
    expect(d.match).toBeNull()
    expect(d.trace.find((t) => t.caseId === 'replenishment')?.status).toBe('cooling-down')
  })

  it('respects disabled cases', () => {
    const rules = defaultRules.map((r) => (r.id === 'tried_not_bought' ? { ...r, enabled: false } : r))
    expect(run('ayse', 'lips', rules).match).toBeNull()
  })

  it('does not suggest a complement the shopper already owns', () => {
    const s = { ...shopper('zeynep') }
    s.orders = [...s.orders, { id: 'X', placedDaysAgo: 200, deliveredDaysAgo: 198, items: ['eye-liner-ink'] }]
    const d = evaluate(s, 'eyes', defaultRules, products)
    const complement = d.trace.find((t) => t.caseId === 'post_delivery_complement')
    expect(complement?.match?.productId).toBe('eye-pencil-brown')
  })
})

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
    const failed = checkCopy(bad, productById.get('face-blush-petal')!).filter((r) => !r.ok).map((r) => r.rule)
    expect(failed).toContain('no-invented-offers')
    expect(failed).toContain('no-surveillance-tone')
  })

  it('never serves a pending variant', () => {
    const d = run('selin', 'face')
    const c = resolveCopy(d.match, productById.get(d.match!.productId), undefined, 'tr', copyLibrary, 'c')
    expect(c.variantId).toBe('a')
  })

  it('uses a template when no reviewed copy exists', () => {
    const c = resolveCopy(
      { caseId: 'replenishment', productId: 'face-found-w230', facts: {} },
      productById.get('face-found-w230'),
      undefined,
      'en',
      copyLibrary,
    )
    expect(c.source).toBe('template')
    expect(c.headline).toContain('W230')
  })
})

describe('case overlap', () => {
  it('skincare pairings go to the routine case, not the complement case', () => {
    const d = run('elif', 'home')
    expect(d.match?.caseId).toBe('routine_gap')
  })
})
