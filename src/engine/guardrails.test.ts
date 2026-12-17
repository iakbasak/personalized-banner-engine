import { describe, expect, it } from 'vitest'
import { productById } from '../data/catalog'
import { checkCopy, LIMITS, passes } from './guardrails'
import type { Lang } from './types'

const petal = productById.get('face-blush-petal')!
const ok = { headline: 'Petal, spring for your cheeks', body: 'A silky powder blush that builds from a hint of colour to a glow.', cta: 'View the blush', lang: 'en' as Lang }
const failed = (patch: Partial<typeof ok>) =>
  checkCopy({ ...ok, ...patch }, petal)
    .filter((r) => !r.ok)
    .map((r) => r.rule)

describe('guardrails', () => {
  it('accepts copy that names the product and stays within the limits', () => {
    expect(passes(checkCopy(ok, petal))).toBe(true)
  })

  it.each([
    ['headline', 'x'.repeat(LIMITS.headline + 1)],
    ['body', 'x'.repeat(LIMITS.body + 1)],
    ['cta', 'x'.repeat(LIMITS.cta + 1)],
  ] as const)('rejects a %s over its limit', (field, text) => {
    expect(failed({ [field]: text })).toContain(`length:${field}`)
  })

  it('rejects an empty field', () => {
    expect(failed({ cta: '  ' })).toContain('length:cta')
  })

  it.each(['Petal, now 20% off', 'Petal blush, free delivery', 'Petal’de %20 indirim', 'Petal ücretsiz kargo'])('rejects an invented offer: %s', (headline) => {
    expect(failed({ headline })).toContain('no-invented-offers')
  })

  it.each(['Petal, guaranteed to last', 'Petal: 100% flawless', 'Petal never fades', 'Petal, garantili renk'])('rejects an absolute claim: %s', (headline) => {
    expect(failed({ headline })).toContain('no-absolute-claims')
  })

  it.each(['We noticed you like Petal', 'You looked at Petal 4 times', 'Petal is left in your bag', 'Sepetinde unuttuğun Petal'])('rejects surveillance tone: %s', (headline) => {
    expect(failed({ headline })).toContain('no-surveillance-tone')
  })

  it('rejects copy that never names the product or its shade', () => {
    expect(failed({ headline: 'A blush for spring', body: 'Silky powder that builds.' })).toContain('names-the-product')
  })

  it('does not mistake hyphenated words for offers', () => {
    expect(failed({ body: 'Petal is a fragrance-free, silky powder blush.' })).not.toContain('no-invented-offers')
  })
})
