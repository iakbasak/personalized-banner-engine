import type { Product } from './types'

const PAPER = '#FBF7F8'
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
 * Near-black shades (mascara, liner) use the product's `mood` colour so the
 * banner doesn't turn into a grey slab.
 */
export function bannerPalette(product: Product) {
  const base = product.mood ?? product.shade.hex
  const background = mix(base, PAPER, 0.84)
  const surface = mix(base, PAPER, 0.68)
  // Accent: the shade itself if it reads on the background, otherwise darken it.
  let accent = product.shade.hex
  if (contrast(accent, background) < 3) accent = mix(base, INK, 0.45)
  // Button text must reach WCAG AA. Prefer white; darken the accent until it does.
  let onAccent = '#FFFFFF'
  if (contrast(onAccent, accent) < 4.5) {
    if (contrast(INK, accent) >= 7) onAccent = INK
    else for (let t = 0.1; contrast('#FFFFFF', accent) < 4.5 && t <= 1; t += 0.1) accent = mix(base, INK, Math.max(0.45, t))
  }
  return { background, surface, accent, onAccent, ink: INK, swatch: product.shade.hex }
}
