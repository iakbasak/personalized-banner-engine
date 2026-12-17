import { useMemo, useState } from 'react'
import { Banner } from '../../components/Banner'
import { Flag } from '../../components/Flag'
import { LANGS, langName } from '../../data/languages'
import { productById, products } from '../../data/catalog'
import { resolveCopy, templateCopy } from '../../engine/copy'
import { evaluate } from '../../engine/evaluate'
import { checkCopy, LIMITS, passes } from '../../engine/guardrails'
import { buildUserPrompt, MODEL, parseCopy, SYSTEM_PROMPT } from '../../engine/prompt'
import type { CaseType, CopyVariant, Lang, Product } from '../../engine/types'
import { useStore } from '../../state/useStore'
import { PAGES } from '../../state/pages'

const statusLabel: Record<CopyVariant['status'], string> = { approved: 'Live', pending: 'Needs review', paused: 'Paused', rejected: 'Rejected' }
const sourceLabel = { claude: 'Written by Claude', human: 'Edited by a person', template: 'From the template' }

type SetStatus = 'review' | 'live' | 'auto'
const setStatusLabel: Record<SetStatus, string> = { review: 'Needs review', live: 'Live', auto: 'Auto' }
const setPill: Record<SetStatus, string> = { review: 'pill pill--pending', live: 'pill pill--approved', auto: 'pill pill--auto' }

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" />
    <path d="M20 20l-4.2-4.2" />
  </svg>
)

/** A copy variant: lines of text. */
const TextIcon = () => (
  <svg className="variant__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M4 6h16M4 12h16M4 18h10" />
  </svg>
)

/** Which products each case can ever recommend, from the catalogue's own data. */
function candidates(): { caseId: CaseType; productId: string }[] {
  const out: { caseId: CaseType; productId: string }[] = []
  const complementTargets = new Set(products.flatMap((p) => p.complements))
  for (const p of products) {
    if (p.tryOn) out.push({ caseId: 'tried_not_bought', productId: p.id })
    if (!p.routineStep && complementTargets.has(p.id)) out.push({ caseId: 'post_delivery_complement', productId: p.id })
    if (p.routineStep && p.routineStep > 1) out.push({ caseId: 'routine_gap', productId: p.id })
    out.push({ caseId: 'replenishment', productId: p.id })
    out.push({ caseId: 'browse_abandon', productId: p.id })
  }
  return out
}
const anchorFor = (caseId: CaseType, productId: string) => (caseId === 'post_delivery_complement' || caseId === 'routine_gap' ? products.find((p) => p.complements.includes(productId)) : undefined)

export function Copy() {
  const { copy, setCopy, rules, shoppers } = useStore()
  const [filter, setFilter] = useState<'all' | SetStatus>('all')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Set<string>>(new Set())

  // Every copy set the engine can serve: reviewed ones, and the ones the template writes.
  const sets = useMemo(() => {
    const inUse = new Map<string, string[]>()
    for (const s of shoppers)
      for (const p of PAGES) {
        const m = evaluate(s, p, rules, products).match
        if (m) {
          const k = `${m.caseId}:${m.productId}`
          const who = inUse.get(k) ?? []
          if (!who.includes(s.name)) inUse.set(k, [...who, s.name])
        }
      }
    const keys = new Set([...candidates().map((c) => `${c.caseId}:${c.productId}`), ...copy.map((e) => e.key)])
    return [...keys]
      .map((key) => {
        const [caseId, productId] = key.split(':') as [CaseType, string]
        const entry = copy.find((e) => e.key === key)
        const v = entry?.variants ?? []
        const status: SetStatus = v.some((x) => x.status === 'pending') ? 'review' : v.some((x) => x.status === 'approved') ? 'live' : 'auto'
        return { key, caseId, productId, entry, status, inUse: inUse.get(key) ?? [], pending: v.filter((x) => x.status === 'pending').length }
      })
      .filter((s) => productById.has(s.productId))
      .sort((a, b) => {
        const rank = { review: 0, live: 1, auto: 2 }
        return rank[a.status] - rank[b.status] || b.inUse.length - a.inUse.length || productById.get(a.productId)!.title.localeCompare(productById.get(b.productId)!.title)
      })
  }, [copy, rules, shoppers])

  const [key, setKey] = useState(() => sets[0].key)
  const current = sets.find((s) => s.key === key) ?? sets[0]
  const q = query.trim().toLowerCase()
  const caseName = (id: CaseType) => rules.find((r) => r.id === id)?.name ?? ''
  const visible = sets.filter((s) => {
    if (filter !== 'all' && s.status !== filter) return false
    if (!q) return true
    const p = productById.get(s.productId)!
    return `${p.title} ${p.shade.name} ${caseName(s.caseId)}`.toLowerCase().includes(q)
  })
  const count = (st: SetStatus) => sets.filter((s) => s.status === st).length
  const product = productById.get(current.productId)!
  const rule = rules.find((r) => r.id === current.caseId)!
  const anchor = anchorFor(current.caseId, current.productId)
  const variants = current.entry?.variants ?? []

  const writeVariants = (next: CopyVariant[]) => setCopy(current.entry ? copy.map((e) => (e.key === current.key ? { ...e, variants: next } : e)) : [...copy, { key: current.key, variants: next }])
  const update = (i: number, patch: Partial<CopyVariant>) => writeVariants(variants.map((v, j) => (j === i ? { ...v, ...patch } : v)))
  const nextId = (lang: Lang) => String.fromCharCode(97 + variants.filter((v) => v.lang === lang).length)
  const openKey = (v: CopyVariant) => `${current.key}:${v.lang}:${v.id}`
  const toggle = (k: string) => setOpen((s) => (s.has(k) ? new Set([...s].filter((x) => x !== k)) : new Set([...s, k])))
  const isOpen = (v: CopyVariant) => open.has(openKey(v)) || (v.status === 'pending' && !open.has('closed:' + openKey(v)))
  const toggleVariant = (v: CopyVariant) => (v.status === 'pending' ? toggle('closed:' + openKey(v)) : toggle(openKey(v)))

  const add = (v: CopyVariant) => writeVariants([...variants, v])
  const writeCustom = () =>
    writeVariants([...variants, ...LANGS.map((lang) => ({ id: nextId(lang), lang, ...templateCopy(current.caseId, product, anchor, lang), status: 'pending' as const, source: 'human' as const }))])

  return (
    <div className="admin-page admin-page--wide admin-split admin-split--wide">
      <nav className="case-list case-list--scroll" aria-label="Copy sets">
        <h1>Copy</h1>
        <p className="muted">Every banner the engine can show. Without reviewed copy, the system writes it from a safe template.</p>
        <label className="search-field">
          <SearchIcon />
          <input type="search" placeholder="Search products or cases" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search copy sets" />
        </label>
        <div className="case-list__filter">
          <div className="fseg" role="group" aria-label="Show">
            {(['all', 'review', 'live', 'auto'] as const).map((f) => (
              <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f === 'all' ? 'All' : f === 'review' ? 'Review' : setStatusLabel[f]} <span className="fseg__count">{f === 'all' ? sets.length : count(f)}</span>
              </button>
            ))}
          </div>
          <p className="case-list__legend">
            <span>
              <i className="status-dot status-dot--live" aria-hidden="true" /> Live
            </span>
            <span>
              <i className="status-dot status-dot--auto" aria-hidden="true" /> Auto
            </span>
          </p>
        </div>
        <p className="case-list__count" aria-live="polite">
          {visible.length === sets.length ? `${sets.length} copy sets` : `${visible.length} of ${sets.length} copy sets`}
        </p>
        <ul>
          {visible.length === 0 && <li className="case-list__empty">No copy sets match. Try another product or case name.</li>}
          {visible.map((s) => {
            const p = productById.get(s.productId)!
            return (
              <li key={s.key}>
                <button className={s.key === current.key ? 'is-active' : ''} aria-current={s.key === current.key} onClick={() => setKey(s.key)}>
                  <span className="case-list__name">
                    <span className="cell-clip">{p.title}</span>
                    <small className="cell-clip">{caseName(s.caseId)}</small>
                  </span>
                  {s.status === 'review' ? (
                    <span className="pill pill--pending" aria-label={`${s.pending} waiting for review`}>
                      {s.pending}
                    </span>
                  ) : (
                    <i className={`status-dot status-dot--${s.status}`} role="img" aria-label={setStatusLabel[s.status]} />
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <section className="editor" aria-label="Copy set">
        <header className="editor__head">
          <div>
            <h2>
              {product.title}, {product.shade.name}
            </h2>
            <p className="muted">
              {rule.name}. Claims the copy may use: {product.claims.join(', ')}.
            </p>
          </div>
          <span className={setPill[current.status]}>{setStatusLabel[current.status]}</span>
        </header>

        <h3 className="editor__sub">What shoppers see now</h3>
        <div className="now-preview">
          {LANGS.map((lang) => {
            const live = variants.filter((v) => v.lang === lang && v.status === 'approved')
            const match = { caseId: current.caseId, productId: current.productId, anchorProductId: anchor?.id, facts: {} }
            return (
              <figure className="now-preview__item" key={lang}>
                <figcaption className="now-preview__head">
                  <Flag lang={lang} />
                  {langName(lang)}
                  <span className={live.length ? 'pill pill--approved' : 'pill pill--auto'}>{live.length ? 'Live' : 'Auto'}</span>
                  <span className="now-preview__src">{live.length ? `Variant ${live.map((v) => v.id.toUpperCase()).join(' and ')}${live.length > 1 ? ', split' : ''}` : 'From the template'}</span>
                </figcaption>
                <span className="mini">
                  <Banner match={match} layout={rule.layout} copy={resolveCopy(match, product, anchor, lang, copy)} lang={lang} interactive={false} />
                </span>
              </figure>
            )
          })}
        </div>
        <p className="editor__note">Edits never change live copy; they become a draft that goes live only when approved.</p>

        {variants.length === 0 ? (
          <div className="empty-copy">
            <strong>No custom copy yet</strong>
            <p className="muted">This banner uses the template above, which only ever states the product, the shade and a catalogue claim. Write your own when it's worth a better line.</p>
            <button className="btn btn--quiet" onClick={writeCustom}>
              Write custom copy
            </button>
          </div>
        ) : (
          LANGS.map((lang) => {
            const list = variants.map((v, i) => ({ v, i })).filter(({ v }) => v.lang === lang)
            if (!list.length) return null
            return (
              <section className="lang-group" key={lang} aria-label={`${langName(lang)} variants`}>
                <h3 className="lang-group__head">
                  <Flag lang={lang} />
                  {langName(lang)} <span className="muted">{list.length}</span>
                </h3>
                <div className="variants">
                  {list.map(({ v, i }) => (
                    <VariantCard
                      key={openKey(v)}
                      variant={v}
                      product={product}
                      open={isOpen(v)}
                      onToggle={() => toggleVariant(v)}
                      onChange={(patch) => update(i, patch)}
                      onDraftFrom={() => {
                        const draft: CopyVariant = { ...v, id: nextId(v.lang), status: 'pending', source: 'human' }
                        add(draft)
                      }}
                    />
                  ))}
                </div>
              </section>
            )
          })
        )}

        <ClaudeDraft caseId={current.caseId} productId={current.productId} onDraft={add} nextId={nextId} />
      </section>
    </div>
  )
}

function VariantCard({
  variant: v,
  product,
  open,
  onToggle,
  onChange,
  onDraftFrom,
}: {
  variant: CopyVariant
  product: Product
  open: boolean
  onToggle: () => void
  onChange: (p: Partial<CopyVariant>) => void
  onDraftFrom: () => void
}) {
  const checks = checkCopy(v, product)
  const ok = passes(checks)
  const editable = v.status === 'pending'
  const edit = (field: 'headline' | 'body' | 'cta') => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ [field]: e.target.value, source: 'human' })
  const id = `v-${v.lang}-${v.id}`

  return (
    <article className={`variant is-${v.status} ${open ? 'is-open' : ''}`}>
      <button className="variant__summary" aria-expanded={open} aria-controls={id} onClick={onToggle}>
        <TextIcon />
        <span className="variant__title">
          <strong>Variant {v.id.toUpperCase()}</strong>
          <span className="variant__preview">{v.headline}</span>
        </span>
        <span className="variant__source">{sourceLabel[v.source]}</span>
        <span className={`pill pill--${v.status}`}>{statusLabel[v.status]}</span>
        <svg className="variant__chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="variant__body" id={id}>
          <label className="field">
            <span>
              Headline{' '}
              <small className="muted">
                {v.headline.length}/{LIMITS.headline}
              </small>
            </span>
            <input value={v.headline} readOnly={!editable} onChange={edit('headline')} />
          </label>
          <label className="field">
            <span>
              Body{' '}
              <small className="muted">
                {v.body.length}/{LIMITS.body}
              </small>
            </span>
            <textarea rows={2} value={v.body} readOnly={!editable} onChange={edit('body')} />
          </label>
          <label className="field">
            <span>
              Button{' '}
              <small className="muted">
                {v.cta.length}/{LIMITS.cta}
              </small>
            </span>
            <input value={v.cta} readOnly={!editable} onChange={edit('cta')} />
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
            {v.status === 'pending' && (
              <>
                <button className="btn" disabled={!ok} onClick={() => onChange({ status: 'approved' })}>
                  Approve and go live
                </button>
                <button className="btn btn--quiet" onClick={() => onChange({ status: 'rejected' })}>
                  Reject
                </button>
                {!ok && <span className="muted">Fix the failed checks to approve.</span>}
              </>
            )}
            {v.status === 'approved' && (
              <>
                <button className="btn btn--quiet" onClick={onDraftFrom}>
                  Edit as a new draft
                </button>
                <button className="btn btn--quiet" onClick={() => onChange({ status: 'paused' })}>
                  Take offline
                </button>
                <span className="muted">Live copy is read-only. Changes go through review.</span>
              </>
            )}
            {v.status === 'paused' && (
              <>
                <button className="btn" disabled={!ok} onClick={() => onChange({ status: 'approved' })}>
                  Go live again
                </button>
                <button className="btn btn--quiet" onClick={onDraftFrom}>
                  Edit as a new draft
                </button>
              </>
            )}
            {v.status === 'rejected' && (
              <button className="btn btn--quiet" onClick={() => onChange({ status: 'pending' })}>
                Move back to review
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  )
}

/**
 * Live generation from the browser. The key is held in memory only and sent
 * straight to Anthropic's API; it's never stored or sent anywhere else.
 */
function ClaudeDraft({ caseId, productId, onDraft, nextId }: { caseId: CaseType; productId: string; onDraft: (v: CopyVariant) => void; nextId: (l: Lang) => string }) {
  const [apiKey, setApiKey] = useState('')
  const [lang, setLang] = useState<Lang>('en')
  const [state, setState] = useState<{ busy: boolean; error?: string }>({ busy: false })
  const product = productById.get(productId)!
  const anchor = anchorFor(caseId, productId)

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
      onDraft({ id: nextId(lang), lang, ...out, status: 'pending', source: 'claude' })
      setState({ busy: false })
    } catch (e) {
      setState({ busy: false, error: e instanceof Error ? e.message : String(e) })
    }
  }

  return (
    <details className="draft">
      <summary>Draft a variant with Claude</summary>
      <p className="muted">
        Uses the same prompt as the build script: product claims and the situation, nothing about the shopper. New drafts arrive as “Needs review”. Paste an Anthropic API key to try it; it stays in
        this tab’s memory.
      </p>
      <div className="draft__row">
        <input type="password" placeholder="sk-ant-…" value={apiKey} onChange={(e) => setApiKey(e.target.value)} aria-label="Anthropic API key" autoComplete="off" />
        <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} aria-label="Language">
          <option value="en">English</option>
          <option value="tr">Turkish</option>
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
    </details>
  )
}
