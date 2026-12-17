import { describe, expect, it } from 'vitest'
import { products } from '../data/catalog'
import { bannerPalette, contrast, mix } from './color'

describe('colour', () => {
  it('measures contrast like WCAG', () => {
    expect(contrast('#FFFFFF', '#000000')).toBeCloseTo(21, 5)
    expect(contrast('#777777', '#777777')).toBeCloseTo(1, 5)
  })

  it('mixes between two colours', () => {
    expect(mix('#000000', '#FFFFFF', 0)).toBe('#000000')
    expect(mix('#000000', '#FFFFFF', 1)).toBe('#ffffff')
  })

  it.each(products.map((p) => [p.id, p] as const))('%s: white banner text passes 4.8:1', (_, product) => {
    expect(contrast('#FFFFFF', bannerPalette(product).deep)).toBeGreaterThanOrEqual(4.8)
  })
})
