import type { CopyVariant, Product } from './types'

export const LIMITS = { headline: 42, body: 110, cta: 20 }

export interface GuardrailResult {
  rule: string
  ok: boolean
  message: string
}

/** Offers the model must never invent. Promotions come from the pricing system, not from copy. */
const PROMO = [/%\s?\d+|\d+\s?%/, /indirim/i, /ücretsiz/i, /bedava/i, /(?<![-\w])free\b(?!-)/i, /\bsale\b/i, /discount/i, /\bsave\b/i]

/** Absolute claims a cosmetics brand can't make without proof. */
const ABSOLUTE = [/%\s?100|100\s?%/, /garanti/i, /guarantee/i, /\bnever\b/i, /asla/i, /mucize/i, /miracle/i, /kalıcı olarak/i, /permanent/i]

/** Phrases that tell the shopper they are being watched. */
const SURVEILLANCE = [
  /gördük/i,
  /fark ettik/i,
  /takip/i,
  /sepetinde unuttu/i,
  /sepetinden çıkar/i,
  /baktığın/i,
  /\bkez\b.*\b(baktın|inceledin)/i,
  /we noticed/i,
  /we saw/i,
  /you (looked|viewed|browsed)/i,
  /left in your (bag|cart)/i,
  /\btimes\b/i,
]

/**
 * Checks one copy variant against brand and safety rules.
 * Runs in the admin (live while editing) and in the generation script
 * (rejected output never reaches the storefront).
 */
export function checkCopy(v: Pick<CopyVariant, 'headline' | 'body' | 'cta' | 'lang'>, product: Product): GuardrailResult[] {
  const text = `${v.headline} ${v.body} ${v.cta}`
  const results: GuardrailResult[] = []

  for (const field of ['headline', 'body', 'cta'] as const) {
    const len = v[field].trim().length
    results.push({
      rule: `length:${field}`,
      ok: len > 0 && len <= LIMITS[field],
      message: len === 0 ? `${field} is empty` : `${field} ${len}/${LIMITS[field]} characters`,
    })
  }

  const promo = PROMO.find((r) => r.test(text))
  results.push({
    rule: 'no-invented-offers',
    ok: !promo,
    message: promo ? `Mentions an offer (“${text.match(promo)?.[0]}”) that isn’t in the product data` : 'No discounts or freebies mentioned',
  })

  const absolute = ABSOLUTE.find((r) => r.test(text))
  results.push({
    rule: 'no-absolute-claims',
    ok: !absolute,
    message: absolute ? `Absolute claim “${text.match(absolute)?.[0]}” needs legal review` : 'No absolute claims',
  })

  const creepy = SURVEILLANCE.find((r) => r.test(text))
  results.push({
    rule: 'no-surveillance-tone',
    ok: !creepy,
    message: creepy ? `“${text.match(creepy)?.[0]}” tells the shopper they were tracked` : 'Doesn’t reveal tracking',
  })

  const shadeWord = product.shade.name.split(' ').slice(-1)[0].toLowerCase()
  const named = text.toLowerCase().includes(product.title.split(' ')[0].toLowerCase()) || text.toLowerCase().includes(shadeWord)
  results.push({
    rule: 'names-the-product',
    ok: named,
    message: named ? 'Names the product or shade' : `Doesn’t name ${product.title} or ${product.shade.name}`,
  })

  return results
}

export const passes = (r: GuardrailResult[]) => r.every((x) => x.ok)
