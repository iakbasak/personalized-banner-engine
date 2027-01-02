import type { Lang, Product } from './types'

/** The shade quiz: four answers, scored against the catalogue. The colour comes from each shade, the finish from its claims. */
export interface Question {
  id: 'where' | 'tone' | 'depth' | 'finish'
  title: Record<Lang, string>
  options: { id: string; label: Record<Lang, string> }[]
}

export const questions: Question[] = [
  {
    id: 'where',
    title: { en: 'What are you choosing for?', tr: 'Ne için seçiyorsun?' },
    options: [
      { id: 'lips', label: { en: 'Lips', tr: 'Dudak' } },
      { id: 'cheeks', label: { en: 'Cheeks', tr: 'Yanak' } },
    ],
  },
  {
    id: 'tone',
    title: { en: 'Which jewellery looks best on you?', tr: 'Hangi takı sana daha çok yakışır?' },
    options: [
      { id: 'warm', label: { en: 'Gold', tr: 'Altın' } },
      { id: 'cool', label: { en: 'Silver', tr: 'Gümüş' } },
      { id: 'any', label: { en: 'Both', tr: 'İkisi de' } },
    ],
  },
  {
    id: 'depth',
    title: { en: 'How much colour do you like?', tr: 'Ne kadar renk seversin?' },
    options: [
      { id: 'light', label: { en: 'A hint', tr: 'Hafif' } },
      { id: 'deep', label: { en: 'A lot', tr: 'Belirgin' } },
    ],
  },
  {
    id: 'finish',
    title: { en: 'Which finish feels like you?', tr: 'Hangi bitiş sana göre?' },
    options: [
      { id: 'matte', label: { en: 'Matte', tr: 'Mat' } },
      { id: 'glow', label: { en: 'A glow', tr: 'Işıltılı' } },
      { id: 'any', label: { en: 'Either', tr: 'Fark etmez' } },
    ],
  },
]

export type Answers = Partial<Record<Question['id'], string>>

const places: Record<string, string[]> = { lips: ['lipstick', 'gloss', 'lipliner'], cheeks: ['blush', 'liquidblush', 'cheekpalette'] }

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
/** More yellow than blue reads as warm on the skin. */
const warmth = (p: Product) => {
  const [r, g, b] = rgb(p.shade.hex)
  return (g - b) / r
}
const light = (p: Product) => {
  const [r, g, b] = rgb(p.shade.hex)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const finish = (p: Product) => (/glow|shine|dewy|highlight/.test(p.claims.join()) ? 'glow' : /matte|powder/.test(p.claims.join()) ? 'matte' : 'any')

/** The two that fit best, best first: with four or five to choose from, more would answer nothing. Warm and light are relative to what stands in the same place. */
export function matchShades(products: Product[], a: Answers): Product[] {
  const pool = products.filter((p) => places[a.where ?? 'lips'].includes(p.kind))
  const rank = (f: (p: Product) => number) => {
    const sorted = [...pool].sort((x, y) => f(x) - f(y))
    return (p: Product) => sorted.indexOf(p) / Math.max(1, pool.length - 1)
  }
  const [warm, pale] = [rank(warmth), rank(light)]
  const score = (p: Product) =>
    (a.tone === 'warm' ? warm(p) : a.tone === 'cool' ? 1 - warm(p) : 0.5) +
    (a.depth === 'light' ? pale(p) : a.depth === 'deep' ? 1 - pale(p) : 0.5) +
    (a.finish === 'any' || finish(p) === a.finish ? 1 : 0)
  return [...pool].sort((x, y) => score(y) - score(x)).slice(0, 2)
}
