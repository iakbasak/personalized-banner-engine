import { useState } from 'react'
import { productById, products } from '../../data/catalog'
import { checkCopy, LIMITS, passes } from '../../engine/guardrails'
import { buildUserPrompt, MODEL, parseCopy, SYSTEM_PROMPT } from '../../engine/prompt'
import type { CaseType, CopyEntry, CopyVariant, Lang, Product } from '../../engine/types'
import { useStore } from '../../state/store'

const statusLabel = { approved: 'Live', pending: 'Needs review', rejected: 'Rejected' }

export function Copy() {
  const { copy, setCopy, rules } = useStore()
  const [key, setKey] = useState(copy[0].key)
  const entry = copy.find((e) => e.key === key)!
  const [caseId, productId] = entry.key.split(':') as [CaseType, string]
  const product = productById.get(productId)!
  const rule = rules.find((r) => r.id === caseId)!

  const updateVariant = (index: number, patch: Partial<CopyVariant>) => {
    const next: CopyEntry[] = copy.map((e) =>
      e.key !== key ? e : { ...e, variants: e.variants.map((v, i) => (i === index ? { ...v, ...patch } : v)) },
    )
    setCopy(next)
  }
  const addVariant = (v: CopyVariant) => setCopy(copy.map((e) => (e.key === key ? { ...e, variants: [...e.variants, v] } : e)))

  const needsReview = (e: CopyEntry) => e.variants.filter((v) => v.status === 'pending').length

  return (
    <div className="admin-page admin-split">
      <nav className="case-list" aria-label="Copy sets">
        <h1>Copy</h1>
        <p className="muted">Only approved variants that pass every check reach the storefront.</p>
        <ul>
          {copy.map((e) => {
            const [c, p] = e.key.split(':')
            const prod = productById.get(p)
            return (
              <li key={e.key}>
                <button className={e.key === key ? 'is-active' : ''} aria-current={e.key === key} onClick={() => setKey(e.key)}>
                  <i className="dot" style={{ background: prod?.shade.hex }} />
                  <span className="case-list__name">
                    {prod?.title}
                    <small>{rules.find((r) => r.id === c)?.name}</small>
                  </span>
                  {needsReview(e) > 0 && <span className="pill pill--warn">{needsReview(e)}</span>}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <section className="editor" aria-label="Variants">
        <header className="editor__head">
          <div>
            <h2>
              {product.title}, {product.shade.name}
            </h2>
            <p className="muted">
              {rule.name}. Claims the copy may use: {product.claims.join(', ')}.
            </p>
          </div>
        </header>

        <div className="variants">
          {entry.variants.map((v, i) => (
            <VariantEditor key={`${v.id}-${v.lang}-${i}`} variant={v} product={product} onChange={(patch) => updateVariant(i, patch)} />
          ))}
        </div>

        <ClaudeDraft caseId={caseId} productId={productId} onDraft={addVariant} nextId={String.fromCharCode(97 + new Set(entry.variants.map((v) => v.id)).size)} />
      </section>
    </div>
  )
}

function VariantEditor({ variant: v, product, onChange }: { variant: CopyVariant; product: Product; onChange: (p: Partial<CopyVariant>) => void }) {
  const checks = checkCopy(v, product)
  const ok = passes(checks)
  const edit = (field: 'headline' | 'body' | 'cta') => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange({ [field]: e.target.value, source: 'human', status: v.status === 'approved' ? 'pending' : v.status })

  return (
    <article className={`variant is-${v.status}`}>
      <header className="variant__head">
        <strong>
          Variant {v.id.toUpperCase()}, {v.lang === 'tr' ? 'Turkish' : 'English'}
        </strong>
        <span className="muted">{v.source === 'claude' ? 'Written by Claude' : v.source === 'human' ? 'Edited by a person' : 'Template'}</span>
        <span className={`pill pill--${v.status}`}>{statusLabel[v.status]}</span>
      </header>

      <label className="field">
        <span>
          Headline <small className="muted">{v.headline.length}/{LIMITS.headline}</small>
        </span>
        <input value={v.headline} onChange={edit('headline')} />
      </label>
      <label className="field">
        <span>
          Body <small className="muted">{v.body.length}/{LIMITS.body}</small>
        </span>
        <textarea rows={2} value={v.body} onChange={edit('body')} />
      </label>
      <label className="field">
        <span>
          Button <small className="muted">{v.cta.length}/{LIMITS.cta}</small>
        </span>
        <input value={v.cta} onChange={edit('cta')} />
      </label>

      <ul className="checks-list">
        {checks
          .filter((c) => !c.ok || !c.rule.startsWith('length'))
          .map((c) => (
            <li key={c.rule} className={c.ok ? 'is-ok' : 'is-fail'}>
              <span aria-hidden="true">{c.ok ? '✓' : '✕'}</span> {c.message}
            </li>
          ))}
      </ul>

      <div className="variant__actions">
        <button className="btn" disabled={!ok || v.status === 'approved'} onClick={() => onChange({ status: 'approved' })}>
          {v.status === 'approved' ? 'Approved' : 'Approve'}
        </button>
        <button className="btn btn--quiet" disabled={v.status === 'rejected'} onClick={() => onChange({ status: 'rejected' })}>
          Reject
        </button>
        {!ok && <span className="muted">Fix the failed checks to approve.</span>}
      </div>
    </article>
  )
}

/**
 * Live generation from the browser. The key is held in memory only and sent
 * straight to Anthropic's API; it's never stored or sent anywhere else.
 */
function ClaudeDraft({ caseId, productId, onDraft, nextId }: { caseId: CaseType; productId: string; onDraft: (v: CopyVariant) => void; nextId: string }) {
  const [apiKey, setApiKey] = useState('')
  const [lang, setLang] = useState<Lang>('tr')
  const [state, setState] = useState<{ busy: boolean; error?: string }>({ busy: false })
  const product = productById.get(productId)!
  // Pair cases describe the product they pair with; find it from the merchandising links.
  const pairs = caseId === 'post_delivery_complement' || caseId === 'routine_gap'
  const anchor = pairs ? products.find((p) => p.complements.includes(productId)) : undefined

  async function draft() {
    setState({ busy: true })
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 400,
          system: SYSTEM_PROMPT,
          messages: [{ role: 'user', content: buildUserPrompt({ caseId, productId, facts: {} }, product, anchor, lang) }],
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error?.message ?? `Request failed (${res.status})`)
      const out = parseCopy(data.content?.[0]?.text ?? '')
      onDraft({ id: nextId, lang, ...out, status: 'pending', source: 'claude' })
      setState({ busy: false })
    } catch (e) {
      setState({ busy: false, error: e instanceof Error ? e.message : String(e) })
    }
  }

  return (
    <section className="draft" aria-label="Draft with Claude">
      <h3 className="editor__sub">Draft a new variant with Claude</h3>
      <p className="muted">
        Uses the same prompt as the build script: product claims and the situation, nothing about the shopper. New drafts arrive as “Needs
        review”. Paste an Anthropic API key to try it; it stays in this tab’s memory.
      </p>
      <div className="draft__row">
        <input type="password" placeholder="sk-ant-…" value={apiKey} onChange={(e) => setApiKey(e.target.value)} aria-label="Anthropic API key" autoComplete="off" />
        <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} aria-label="Language">
          <option value="tr">Turkish</option>
          <option value="en">English</option>
        </select>
        <button className="btn" disabled={!apiKey || state.busy} onClick={draft}>
          {state.busy ? 'Drafting…' : 'Draft variant'}
        </button>
      </div>
      {state.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      <details>
        <summary>See the prompt</summary>
        <pre>{SYSTEM_PROMPT}</pre>
        <pre>{buildUserPrompt({ caseId, productId, facts: {} }, product, anchor, lang)}</pre>
      </details>
    </section>
  )
}
