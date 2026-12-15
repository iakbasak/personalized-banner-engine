import { LIMITS } from './guardrails'
import type { CaseMatch, CaseRule, Lang, Product } from './types'

/**
 * One prompt, used by both the offline generator (scripts/generate-copy.ts)
 * and the "Draft with Claude" button in Admin → Copy.
 *
 * The model only sees product facts and case facts. It never sees the
 * shopper's name, order IDs or browsing history: it doesn't need them, and
 * keeping them out is simpler than trusting the copy not to repeat them.
 */
export const SYSTEM_PROMPT = `You write banner copy for Mavera, an Istanbul colour-cosmetics brand.
Voice: warm, confident, brief. Sensory words over hype. Second person singular ("sen" in Turkish).

Hard rules:
- Use only claims listed in PRODUCT CLAIMS. Never invent benefits, ingredients or numbers.
- Never mention discounts, prices, free gifts, shipping or urgency. Offers come from another system.
- Never tell the shopper they were watched: no "we noticed", "you looked at", "left in your bag", no counts of views.
- No absolute claims ("100%", "guaranteed", "never", "permanent").
- Name the product or the shade.
- headline ≤ ${LIMITS.headline} characters, body ≤ ${LIMITS.body}, cta ≤ ${LIMITS.cta}. The CTA says exactly what happens.

Return only JSON: {"headline": string, "body": string, "cta": string}`

const intent: Record<CaseRule['id'], string> = {
  tried_not_bought: 'They tried this shade in virtual try-on and haven’t bought it. Bring the shade back gently.',
  post_delivery_complement: 'Their order arrived recently. This product pairs with something in it.',
  routine_gap: 'They use one step of a skincare routine. This product is the missing step before it.',
  replenishment: 'They bought this a while ago and are probably running low. Make reordering the same shade effortless.',
  browse_abandon: 'They keep coming back to this product. Help them decide, with no pressure.',
}

export function buildUserPrompt(match: CaseMatch, product: Product, anchor: Product | undefined, lang: Lang) {
  const claims = lang === 'tr' ? product.claimsTr : product.claims
  return [
    `LANGUAGE: ${lang === 'tr' ? 'Turkish' : 'English'}`,
    `SITUATION: ${intent[match.caseId]}`,
    `PRODUCT: ${product.title}, shade "${product.shade.name}"`,
    `PRODUCT CLAIMS: ${claims.join('; ')}`,
    anchor ? `RELATED PRODUCT THEY OWN: ${anchor.title}` : '',
  ]
    .filter(Boolean)
    .join('\n')
}

export function parseCopy(text: string) {
  const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)
  const data = JSON.parse(json)
  for (const k of ['headline', 'body', 'cta']) if (typeof data[k] !== 'string') throw new Error(`Missing "${k}" in model output`)
  return data as { headline: string; body: string; cta: string }
}

export const MODEL = 'claude-sonnet-5-5'
