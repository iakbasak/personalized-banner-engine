import type { Product } from './types'

const INK = '#221B2E'

function toRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function toHex([r, g, b]: number[]) {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
}

export function mix(a: string, b: string, amountOfB: number) {
  const x = toRgb(a)
  const y = toRgb(b)
  return toHex(x.map((v, i) => v + (y[i] - v) * amountOfB))
}

function luminance(hex: string) {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/**
 * Banner palette derived from the product's own shade.
 * `deep` is the band behind the headline: the shade, darkened until white text
 * passes WCAG AA. `tint` is the light card the packshot sits on.
 * Near-black shades (mascara, liner) use the product's `mood` colour instead.
 */
export function bannerPalette(product: Product) {
  const base = product.mood ?? product.shade.hex
  let deep = mix(base, INK, 0.25)
  for (let t = 0.3; contrast('#FFFFFF', deep) < 4.8 && t <= 1; t += 0.05) deep = mix(base, INK, t)
  const glow = mix(deep, base, 0.45)
  const tint = mix(base, '#FFFFFF', 0.86)
  return { deep, glow, tint, swatch: product.shade.hex }
}
