import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { CaseList, Editor, ListAndEditor } from '../../components/CaseList'
import { EmptyState } from '../../components/EmptyState'
import { Flag } from '../../components/Flag'
import { NowPreview } from '../../components/NowPreview'
import { SearchField } from '../../components/SearchField'
import { SegmentedControl } from '../../components/SegmentedControl'
import { StatusDot, StatusPill } from '../../components/StatusPill'
import { useToast } from '../../components/useToast'
import { VariantCard } from '../../components/VariantCard'
import { productById, products } from '../../data/catalog'
import { LANGS, langName } from '../../data/languages'
import { templateCopy } from '../../engine/copy'
import { evaluate } from '../../engine/evaluate'
import type { CaseType, CopyVariant, Lang } from '../../engine/types'
import { PAGES } from '../../state/pages'
import { useStore } from '../../state/useStore'
import { ClaudeDraft } from './ClaudeDraft'

type SetStatus = 'review' | 'live' | 'auto'
const setStatusLabel: Record<SetStatus, string> = { review: 'Needs review', live: 'Live', auto: 'Auto' }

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
const statusSaid: Record<CopyVariant['status'], string> = { approved: 'Copy is live', paused: 'Copy is offline', rejected: 'Draft rejected', pending: 'Back in review' }
const anchorFor = (caseId: CaseType, productId: string) => (caseId === 'post_delivery_complement' || caseId === 'routine_gap' ? products.find((p) => p.complements.includes(productId)) : undefined)

export function Copy() {
  const { copy, setCopy, rules, shoppers } = useStore()
  const toast = useToast()
  const variantsRef = useRef<HTMLDivElement>(null)
  const [removed, setRemoved] = useState(0)
  // The button that had focus is gone with its card. After the dialog has closed: until then the page can't take focus.
  useEffect(() => {
    if (removed) variantsRef.current?.focus()
  }, [removed])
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
  // One past the last letter in use, so a deleted variant never lends its name to another
  const nextId = (lang: Lang) => String.fromCharCode(1 + Math.max(96, ...variants.filter((v) => v.lang === lang).map((v) => v.id.charCodeAt(0))))
  const change = (i: number, patch: Partial<CopyVariant>) => {
    update(i, patch)
    const { id, lang, status } = variants[i]
    if (!patch.status || patch.status === status) return
    // From the state as it is then: other edits made in the meantime stay
    const putBack = () => setCopy((all) => all.map((e) => (e.key === current.key ? { ...e, variants: e.variants.map((v) => (v.id === id && v.lang === lang ? { ...v, status } : v)) } : e)))
    toast(statusSaid[patch.status], putBack)
  }
  const remove = (i: number) => {
    writeVariants(variants.filter((_, j) => j !== i))
    toast('Draft deleted')
    setRemoved((n) => n + 1)
  }
  const openKey = (v: CopyVariant) => `${current.key}:${v.lang}:${v.id}`
  const toggle = (k: string) => setOpen((s) => (s.has(k) ? new Set([...s].filter((x) => x !== k)) : new Set([...s, k])))
  const isOpen = (v: CopyVariant) => open.has(openKey(v)) || (v.status === 'pending' && !open.has('closed:' + openKey(v)))
  const toggleVariant = (v: CopyVariant) => (v.status === 'pending' ? toggle('closed:' + openKey(v)) : toggle(openKey(v)))

  const add = (v: CopyVariant) => writeVariants([...variants, v])
  const writeCustom = () =>
    writeVariants([...variants, ...LANGS.map((lang) => ({ id: nextId(lang), lang, ...templateCopy(current.caseId, product, anchor, lang), status: 'pending' as const, source: 'human' as const }))])

  return (
    <ListAndEditor
      wide
      list={
        <CaseList
          title="Copy"
          intro="Every banner the engine can show. Without reviewed copy, the system writes it from a safe template."
          label="Copy sets"
          selected={current.key}
          onSelect={setKey}
          count={visible.length === sets.length ? `${sets.length} copy sets` : `${visible.length} of ${sets.length} copy sets`}
          empty="No copy sets match. Try another product or case name."
          filters={
            <>
              <SearchField label="Search copy sets" placeholder="Search products or cases" value={query} onChange={setQuery} />
              <div className="case-list__filter">
                <SegmentedControl
                  label="Show"
                  options={(['all', 'review', 'live', 'auto'] as const).map((f) => ({
                    id: f,
                    label: f === 'all' ? 'All' : f === 'review' ? 'Review' : setStatusLabel[f],
                    count: f === 'all' ? sets.length : count(f),
                  }))}
                  value={filter}
                  onChange={setFilter}
                />
                <p className="case-list__legend">
                  <span>
                    <StatusDot status="live" /> Live
                  </span>
                  <span>
                    <StatusDot status="auto" /> Auto
                  </span>
                </p>
              </div>
            </>
          }
          items={visible.map((s) => ({
            id: s.key,
            name: productById.get(s.productId)!.title,
            sub: caseName(s.caseId),
            status:
              s.status === 'review' ? (
                <StatusPill status="review" label={`${s.pending} waiting for review`}>
                  {s.pending}
                </StatusPill>
              ) : (
                <StatusDot status={s.status} label={setStatusLabel[s.status]} />
              ),
          }))}
        />
      }
    >
      <Editor
        title={`${product.title}, ${product.shade.name}`}
        intro={`${rule.name}. Claims the copy may use: ${product.claims.join(', ')}.`}
        status={<StatusPill status={current.status}>{setStatusLabel[current.status]}</StatusPill>}
      >
        <h3 className="editor__sub">What shoppers see now</h3>
        <NowPreview caseId={current.caseId} product={product} anchor={anchor} layout={rule.layout} copy={copy} />
        <p className="editor__note">Edits never change live copy; they become a draft that goes live only when approved.</p>

        <div className="variant-groups" ref={variantsRef} tabIndex={-1} role="group" aria-label="Variants">
          {variants.length === 0 ? (
            <EmptyState
              title="No custom copy yet"
              action={
                <Button variant="quiet" onClick={writeCustom}>
                  Write custom copy
                </Button>
              }
            >
              This banner uses the template above, which only ever states the product, the shade and a catalogue claim. Write your own when it's worth a better line.
            </EmptyState>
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
                        onChange={(patch) => change(i, patch)}
                        onDelete={() => remove(i)}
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
        </div>

        <ClaudeDraft caseId={current.caseId} productId={current.productId} anchor={anchor} onDraft={add} nextId={nextId} />
      </Editor>
    </ListAndEditor>
  )
}
