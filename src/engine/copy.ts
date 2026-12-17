import { editorial, templates } from '../data/copy'
import { LIMITS } from './guardrails'
import type { CaseMatch, CaseType, CopyEntry, Lang, Product } from './types'

export interface ResolvedCopy {
  headline: string
  body: string
  cta: string
  source: 'claude' | 'template' | 'human' | 'editorial'
  variantId: string
}

const fill = (s: string, vars: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '')

/**
 * Pick reviewed copy for a match. Only `approved` variants are eligible;
 * anything else falls back to the deterministic template.
 */
export function resolveCopy(match: CaseMatch | null, product: Product | undefined, anchor: Product | undefined, lang: Lang, library: CopyEntry[], preferVariant = 'a'): ResolvedCopy {
  if (!match || !product) return { ...editorial[lang], source: 'editorial', variantId: 'editorial' }

  const entry = library.find((e) => e.key === `${match.caseId}:${match.productId}`)
  const approved = entry?.variants.filter((v) => v.lang === lang && v.status === 'approved') ?? []
  const pick = approved.find((v) => v.id === preferVariant) ?? approved[0]
  if (pick) return { headline: pick.headline, body: pick.body, cta: pick.cta, source: pick.source, variantId: pick.id }

  return { ...templateCopy(match.caseId, product, anchor, lang), source: 'template', variantId: 'template' }
}

/** The safe copy the system writes by itself when no reviewed copy exists. */
export function templateCopy(caseId: CaseType, product: Product, anchor: Product | undefined, lang: Lang) {
  const t = templates[caseId][lang]
  const write = (short: boolean) => {
    // Long catalogue names ("Velvet Matte Black Suede Lipstick") can push a line past its limit;
    // the short form keeps the first two words, which still name the product line.
    const name = (s: string) => (short ? s.split(' ').slice(0, 2).join(' ') : s)
    const vars = {
      title: name(product.title),
      shade: product.shade.name,
      claim: (lang === 'tr' ? product.claimsTr : product.claims)[0] ?? '',
      anchor: name(anchor?.title ?? ''),
    }
    return { headline: fill(t.headline, vars), body: fill(t.body, vars), cta: t.cta }
  }
  const full = write(false)
  const fits = full.headline.length <= LIMITS.headline && full.body.length <= LIMITS.body
  return fits ? full : write(true)
}
