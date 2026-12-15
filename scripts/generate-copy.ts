/**
 * Drafts banner copy with Claude for every (case, product) the engine can
 * currently produce for the demo shoppers, checks each draft against the
 * guardrails, and writes them to drafts/copy-drafts.json for human review.
 *
 *   ANTHROPIC_API_KEY=sk-ant-... npm run copy:generate
 *
 * Reviewed variants are then moved into src/data/copy.ts. Nothing generated
 * here reaches the storefront without that step.
 */
import Anthropic from '@anthropic-ai/sdk'
import { mkdirSync, writeFileSync } from 'node:fs'
import { productById, products } from '../src/data/catalog'
import { defaultRules } from '../src/data/rules'
import { shoppers } from '../src/data/shoppers'
import { evaluate } from '../src/engine/evaluate'
import { checkCopy, passes } from '../src/engine/guardrails'
import { buildUserPrompt, MODEL, parseCopy, SYSTEM_PROMPT } from '../src/engine/prompt'
import type { CaseMatch, Lang } from '../src/engine/types'

if (!process.env.ANTHROPIC_API_KEY) {
  console.error('Set ANTHROPIC_API_KEY to generate copy.')
  process.exit(1)
}
const client = new Anthropic()
const VARIANTS_PER_LANG = 2

// Every distinct match the engine produces, on any page, for any shopper.
const matches = new Map<string, CaseMatch>()
for (const s of shoppers)
  for (const page of ['home', 'lips', 'eyes', 'face', 'skincare'] as const)
    for (const t of evaluate(s, page, defaultRules, products).trace)
      if (t.match) matches.set(`${t.match.caseId}:${t.match.productId}`, t.match)

const drafts = []
for (const [key, match] of matches) {
  const product = productById.get(match.productId)!
  const anchor = match.anchorProductId ? productById.get(match.anchorProductId) : undefined
  for (const lang of ['tr', 'en'] as Lang[]) {
    for (let i = 0; i < VARIANTS_PER_LANG; i++) {
      const res = await client.messages.create({
        model: MODEL,
        max_tokens: 400,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: buildUserPrompt(match, product, anchor, lang) + (i ? '\nWrite a different angle from the obvious one.' : '') }],
      })
      const text = res.content.map((b) => (b.type === 'text' ? b.text : '')).join('')
      const copy = parseCopy(text)
      const checks = checkCopy({ ...copy, lang }, product)
      drafts.push({ key, lang, ...copy, passes: passes(checks), failed: checks.filter((c) => !c.ok).map((c) => c.message) })
      console.log(`${passes(checks) ? '✓' : '✕'} ${key} [${lang}] ${copy.headline}`)
    }
  }
}

mkdirSync('drafts', { recursive: true })
writeFileSync('drafts/copy-drafts.json', JSON.stringify(drafts, null, 2))
console.log(`\n${drafts.length} drafts written to drafts/copy-drafts.json`)
