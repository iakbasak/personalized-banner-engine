import type { Lang, Product } from '../engine/types'
import { kindLabel } from './storeText'
import { claimsOf } from './productText'

/** Products that carry every word typed, in their name, type, shade or claims. Names come first. */
export function searchProducts(products: Product[], query: string, lang: Lang): Product[] {
  const words = query.toLocaleLowerCase(lang).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const low = (s: string) => s.toLocaleLowerCase(lang)
  return products
    .map((p) => {
      const name = low(`${p.title} ${kindLabel[p.kind]?.[lang] ?? ''} ${p.shade.name}`)
      const all = `${name} ${low(claimsOf(p, lang).join(' '))}`
      return { p, fits: words.every((w) => all.includes(w)), inName: words.every((w) => name.includes(w)) }
    })
    .filter((x) => x.fits)
    .sort((a, b) => Number(b.inName) - Number(a.inName))
    .map((x) => x.p)
}
