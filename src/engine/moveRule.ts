import type { CaseRule } from './types'

/** Cases in the order the engine checks them. */
export const byPriority = (rules: CaseRule[]) => [...rules].sort((a, b) => b.priority - a.priority)

/**
 * Moves a case one place up (-1) or down (1). The cases trade their priorities, so the numbers stay the ones people
 * set; where two were equal, they are spread by one, because equal cases have no order to change.
 */
export function moveRule(rules: CaseRule[], id: CaseRule['id'], by: -1 | 1): CaseRule[] {
  const order = byPriority(rules)
  const at = order.findIndex((r) => r.id === id)
  const to = at + by
  if (at < 0 || to < 0 || to >= order.length) return rules
  const numbers = order.map((r) => r.priority)
  for (let i = numbers.length - 2; i >= 0; i--) numbers[i] = Math.max(numbers[i], numbers[i + 1] + 1)
  for (let i = 0, top = 100; i < numbers.length; i++) top = (numbers[i] = Math.min(numbers[i], top)) - 1
  ;[order[at], order[to]] = [order[to], order[at]]
  const next = new Map(order.map((r, i) => [r.id, numbers[i]]))
  return rules.map((r) => ({ ...r, priority: next.get(r.id)! }))
}
