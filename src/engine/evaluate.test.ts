import { describe, expect, it } from 'vitest'
import { products } from '../data/catalog'
import { defaultRules } from '../data/rules'
import { shoppers } from '../data/shoppers'
import { evaluate } from './evaluate'
import type { CaseRule } from './types'

const shopper = (id: string) => shoppers.find((s) => s.id === id)!
const run = (id: string, page: Parameters<typeof evaluate>[1] = 'home', rules: CaseRule[] = defaultRules) => evaluate(shopper(id), page, rules, products)

describe('case selection', () => {
  it.each([
    ['emma', 'lips', 'tried_not_bought', 'lip-velvet-007'],
    ['olivia', 'eyes', 'post_delivery_complement', 'eye-palette-dusk'],
    ['sophia', 'skincare', 'routine_gap', 'prep-spray'],
    ['emily', 'face', 'replenishment', 'face-found-n120'],
    ['mia', 'face', 'browse_abandon', 'face-blush-petal'],
  ] as const)('%s on %s gets %s', (id, page, caseId, productId) => {
    const d = run(id, page)
    expect(d.match?.caseId).toBe(caseId)
    expect(d.match?.productId).toBe(productId)
  })

  it('falls back when the shopper has not consented', () => {
    const d = run('ava')
    expect(d.match).toBeNull()
    expect(d.trace.every((t) => t.status === 'no-consent')).toBe(true)
  })

  it('falls back for a first-time visitor', () => {
    expect(run('guest').match).toBeNull()
  })

  it('does not show a lipstick on the eyes page', () => {
    const d = run('emma', 'eyes')
    expect(d.match).toBeNull()
    expect(d.trace.find((t) => t.caseId === 'tried_not_bought')?.status).toBe('not-on-this-page')
  })

  it('respects cooldowns', () => {
    const rules = defaultRules.map((r) => (r.id === 'replenishment' ? { ...r, cooldownDays: 14 } : r))
    const d = run('emily', 'face', rules)
    expect(d.match).toBeNull()
    expect(d.trace.find((t) => t.caseId === 'replenishment')?.status).toBe('cooling-down')
  })

  it('respects disabled cases', () => {
    const rules = defaultRules.map((r) => (r.id === 'tried_not_bought' ? { ...r, enabled: false } : r))
    expect(run('emma', 'lips', rules).match).toBeNull()
  })

  it('does not suggest a complement the shopper already owns', () => {
    const s = { ...shopper('olivia') }
    s.orders = [...s.orders, { id: 'X', placedDaysAgo: 400, deliveredDaysAgo: 398, items: ['eye-palette-dusk'] }]
    const d = evaluate(s, 'eyes', defaultRules, products)
    const complement = d.trace.find((t) => t.caseId === 'post_delivery_complement')
    expect(complement?.status).toBe('no-signal')
  })
})

describe('case overlap', () => {
  it('routine pairings go to the routine case, not the complement case', () => {
    const d = run('sophia', 'home')
    expect(d.match?.caseId).toBe('routine_gap')
  })
})

describe('decision trace', () => {
  it('has one entry per case, in priority order', () => {
    const d = run('emma', 'lips')
    const order = [...defaultRules].sort((a, b) => b.priority - a.priority).map((r) => r.id)
    expect(d.trace.map((t) => t.caseId)).toEqual(order)
  })

  it('marks exactly one case as selected when a case wins', () => {
    for (const s of shoppers)
      for (const page of ['home', 'lips', 'eyes', 'face', 'skincare'] as const) {
        const d = evaluate(s, page, defaultRules, products)
        expect(d.trace.filter((t) => t.status === 'selected').length).toBe(d.match ? 1 : 0)
      }
  })

  it('is pure: the same input gives the same decision', () => {
    expect(run('olivia', 'eyes')).toEqual(run('olivia', 'eyes'))
  })
})
