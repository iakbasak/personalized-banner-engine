import { describe, expect, it } from 'vitest'
import { defaultRules } from '../data/rules'
import { byPriority, moveRule } from './moveRule'

const names = (rules: typeof defaultRules) => byPriority(rules).map((r) => r.id)

describe('moveRule', () => {
  it('trades places and priorities with the neighbour, and nothing else changes', () => {
    const before = byPriority(defaultRules)
    const after = moveRule(defaultRules, before[1].id, -1)
    expect(names(after)).toEqual([before[1], before[0], ...before.slice(2)].map((r) => r.id))
    expect(byPriority(after).map((r) => r.priority)).toEqual(before.map((r) => r.priority))
    expect(moveRule(after, before[1].id, 1)).toEqual(defaultRules)
  })

  it('leaves the first and the last where they are', () => {
    const order = names(defaultRules)
    expect(moveRule(defaultRules, order[0], -1)).toBe(defaultRules)
    expect(moveRule(defaultRules, order.at(-1)!, 1)).toBe(defaultRules)
  })

  it.each([0, 50, 100])('moves a case past others with the same priority (%i), inside 0 to 100', (priority) => {
    const equal = defaultRules.map((r) => ({ ...r, priority }))
    const order = names(equal)
    const after = moveRule(equal, order[2], -1)
    expect(names(after)).toEqual([order[0], order[2], order[1], order[3], order[4]])
    for (const r of after) expect(r.priority >= 0 && r.priority <= 100).toBe(true)
  })
})
