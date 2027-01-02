import { useMemo, useState } from 'react'
import { ActionMenu } from '../../components/ActionMenu'
import { Banner } from '../../components/Banner'
import { CaseList, Editor, ListAndEditor } from '../../components/CaseList'
import { ChoiceChips } from '../../components/ChoiceChips'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { DataTable, NoValue, TwoLines, type SortState } from '../../components/DataTable'
import { FieldGroup, Fields, NumberField, RangeField, SelectField, Switch } from '../../components/FormField'
import { Panel } from '../../components/Panel'
import { PromoCard } from '../../components/PromoCard'
import { SegmentedControl } from '../../components/SegmentedControl'
import { sortRows } from '../../components/sortRows'
import { StatusPill } from '../../components/StatusPill'
import { useToast } from '../../components/useToast'
import { productById, products } from '../../data/catalog'
import { defaultRules, paramLabels } from '../../data/rules'
import { evaluate } from '../../engine/evaluate'
import { byPriority, moveRule } from '../../engine/moveRule'
import type { BannerLayout, CaseType, PageContext, Shopper, TraceEntry } from '../../engine/types'
import { PAGES, pageLabels } from '../../state/pages'
import { useBanner } from '../../state/useBanner'
import { useStore } from '../../state/useStore'

const layouts: { id: BannerLayout; label: string }[] = [
  { id: 'spotlight', label: 'Spotlight: one product' },
  { id: 'pair', label: 'Pair: owned product + suggestion' },
  { id: 'refill', label: 'Refill: same shade again' },
]

const DAY = 86_400_000
const fmtDate = (daysAgo: number) =>
  new Date(Date.now() - daysAgo * DAY).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })

/** The moment behind a match, as a dated event: what happened and how many days ago. */
function signalOf(entry: TraceEntry, shopper: Shopper): { label: string; daysAgo: number } | null {
  const f = entry.match?.facts ?? {}
  if (typeof f.lastTriedDaysAgo === 'number') return { label: 'Tried on', daysAgo: f.lastTriedDaysAgo }
  if (typeof f.deliveredDaysAgo === 'number') return { label: 'Delivered', daysAgo: f.deliveredDaysAgo }
  if (typeof f.daysSincePurchase === 'number') return { label: 'Bought', daysAgo: f.daysSincePurchase }
  if (typeof f.views === 'number' && entry.match) {
    const last = shopper.events.filter((e) => e.productId === entry.match!.productId).sort((a, b) => a.daysAgo - b.daysAgo)[0]
    if (last) return { label: 'Last viewed', daysAgo: last.daysAgo }
  }
  return null
}

type Row = {
  shopper: Shopper
  wonOn: PageContext[]
  entry: TraceEntry
  product?: { title: string; shade: string }
  signal: { label: string; daysAgo: number } | null
}
type SortKey = 'name' | 'reason' | 'product' | 'date'
type Show = 'all' | 'gets' | 'not'

export function Cases() {
  const { rules, updateRule, setRules, shoppers } = useStore()
  const sorted = byPriority(rules)
  const [selected, setSelected] = useState<CaseType>(sorted[0].id)
  const rule = rules.find((r) => r.id === selected)!
  const [show, setShow] = useState<Show>('all')
  const [sort, setSort] = useState<SortState<SortKey>>({ key: 'reason', desc: true })
  const [asking, setAsking] = useState(false)
  // Also clears what was typed but not in use
  const [resets, setResets] = useState(0)
  const toast = useToast()
  const [picked, setPicked] = useState<string | null>(null)

  // Who does this case reach right now, where, and on what signal?
  const rows: Row[] = useMemo(
    () =>
      shoppers.map((s) => {
        const results = PAGES.map((p) => ({
          page: p,
          d: evaluate(s, p, rules, products),
        }))
        const wonOn = results.filter((r) => r.d.rule?.id === rule.id).map((r) => r.page)
        const entry = (results.find((r) => r.d.rule?.id === rule.id) ?? results[0]).d.trace.find((t) => t.caseId === rule.id)!
        const p = entry.match ? productById.get(entry.match.productId) : undefined
        return {
          shopper: s,
          wonOn,
          entry,
          product: p ? { title: p.title, shade: p.shade.name } : undefined,
          signal: entry.match ? signalOf(entry, s) : null,
        }
      }),
    [shoppers, rules, rule.id],
  )
  const gets = rows.filter((r) => r.wonOn.length)
  const visible = sortRows(
    rows.filter((r) => show === 'all' || r.wonOn.length > 0 === (show === 'gets')),
    sort,
    // Dates are counted back from today, so the newest has the largest value
    (r, key) => (key === 'name' ? r.shopper.name : key === 'reason' ? r.wonOn.length * 10 + (r.entry.match ? 1 : 0) : key === 'product' ? (r.product?.title ?? '~') : -(r.signal?.daysAgo ?? 9999)),
  )

  // The previewed shopper: the one picked in the table, else the first who gets this case.
  const current = rows.find((r) => r.shopper.id === picked) ?? gets[0] ?? rows[0]

  const place = sorted.indexOf(rule)
  const move = (by: -1 | 1) => {
    const before = new Map(rules.map((r) => [r.id, r.priority]))
    setRules((rs) => moveRule(rs, rule.id, by))
    toast(`${rule.name} is now number ${place + by + 1}`, () => setRules((rs) => rs.map((r) => ({ ...r, priority: before.get(r.id)! }))))
  }
  const start = defaultRules.find((r) => r.id === rule.id)!
  const reset = () => {
    setAsking(false)
    updateRule(rule.id, start)
    setResets((n) => n + 1)
    toast(`${rule.name} is back to its start`)
  }

  const set = (patch: Partial<typeof rule>) => updateRule(rule.id, patch)

  return (
    <ListAndEditor
      list={
        <CaseList
          title="Cases"
          intro="Checked from top to bottom. The first case that fits the page wins."
          label="Cases by priority"
          selected={selected}
          onSelect={(id) => {
            setSelected(id as CaseType)
            setPicked(null)
          }}
          items={sorted.map((r) => ({ id: r.id, name: r.name, lead: r.priority, status: !r.enabled && <StatusPill status="off">Off</StatusPill> }))}
        />
      }
    >
      <Editor
        title={rule.name}
        intro={rule.description}
        status={
          <>
            <Switch label={rule.name} checked={rule.enabled} onChange={(enabled) => set({ enabled })} />
            <ActionMenu
              label={`More actions for ${rule.name}`}
              actions={[
                { label: 'Move up', onSelect: () => move(-1), disabled: place === 0 },
                { label: 'Move down', onSelect: () => move(1), disabled: place === sorted.length - 1 },
              ]}
              destructive={{ label: 'Reset this case', onSelect: () => setAsking(true), disabled: JSON.stringify(rule) === JSON.stringify(start) }}
            />
          </>
        }
      >
        <Fields key={`${rule.id}-${resets}`}>
          <RangeField label="Priority" value={rule.priority} onChange={(priority) => set({ priority })} />
          {Object.entries(rule.params).map(([k, v]) => (
            <NumberField
              key={k}
              label={paramLabels[k]?.label ?? k}
              unit={paramLabels[k]?.unit ?? ''}
              min={paramLabels[k]?.min}
              max={paramLabels[k]?.max}
              value={v}
              onChange={(n) => set({ params: { ...rule.params, [k]: n } })}
            />
          ))}
          <NumberField label="Don’t repeat for" unit="days" max={90} value={rule.cooldownDays} onChange={(cooldownDays) => set({ cooldownDays })} />
          <SelectField label="Banner layout" options={layouts} value={rule.layout} onChange={(layout) => set({ layout })} />
          <FieldGroup label="Show on">
            <ChoiceChips label="Show on" options={PAGES.map((p) => ({ id: p, label: pageLabels[p].en }))} value={rule.placements} onChange={(placements) => set({ placements })} />
          </FieldGroup>
        </Fields>
      </Editor>
      {asking && (
        <ConfirmDialog title="Reset this case?" confirmLabel="Reset case" cancelLabel="Keep my changes" onConfirm={reset} onCancel={() => setAsking(false)}>
          Your changes to “{rule.name}” will be gone for good. Other cases stay as they are.
        </ConfirmDialog>
      )}

      <div className="split">
        <Panel
          title="Who gets it right now"
          tools={
            <SegmentedControl
              label="Show shoppers"
              options={[
                { id: 'all', label: 'All' },
                { id: 'gets', label: 'Gets it' },
                { id: 'not', label: 'Doesn’t' },
              ]}
              value={show}
              onChange={setShow}
            />
          }
          hint={`${gets.length} of ${rows.length} shoppers`}
        >
          <DataTable
            rows={visible}
            rowKey={(r) => r.shopper.id}
            sort={sort}
            onSort={setSort}
            selected={current.shopper.id}
            onSelect={setPicked}
            empty={show === 'gets' ? 'Nobody gets this case right now. Check its days and pages above.' : 'Every shopper gets this case right now.'}
            columns={[
              { key: 'name', label: 'Shopper', sortable: true, width: '14%', cell: (r) => r.shopper.name },
              { key: 'reason', label: 'Reason', sortable: true, width: '36%', cell: (r) => <Reason row={r} /> },
              {
                key: 'product',
                label: 'Product',
                sortable: true,
                width: '36%',
                cell: (r) =>
                  r.product ? (
                    <TwoLines sub={r.product.shade} clip>
                      {r.product.title}
                    </TwoLines>
                  ) : (
                    <NoValue />
                  ),
              },
              {
                key: 'date',
                label: 'Date',
                sortable: true,
                numeric: true,
                width: '14%',
                cell: (r) => (r.signal ? <TwoLines sub={r.signal.label}>{fmtDate(r.signal.daysAgo)}</TwoLines> : <NoValue />),
              },
            ]}
          />
        </Panel>

        <PreviewPane row={current} placements={rule.placements} />
      </div>
    </ListAndEditor>
  )
}

/** Whether the shopper gets the case, and why or why not. */
function Reason({ row: { wonOn, shopper, entry } }: { row: Row }) {
  const gets = wonOn.length > 0
  return (
    <TwoLines sub={gets ? `on ${wonOn.map((p) => pageLabels[p].en).join(', ')}` : entry.detail} clip={!gets}>
      {gets ? <StatusPill status="engine">Shown</StatusPill> : <StatusPill status="off">{!shopper.consent ? 'Opted out' : entry.status === 'matched' ? 'Outranked' : 'Not now'}</StatusPill>}
    </TwoLines>
  )
}

/** What the selected shopper sees, on the page you pick. */
function PreviewPane({ row, placements }: { row: Row; placements: PageContext[] }) {
  const pages = row.wonOn.length ? row.wonOn : placements.length ? placements : (['home'] as PageContext[])
  const [chosen, setChosen] = useState<PageContext | null>(null)
  const page = chosen && pages.includes(chosen) ? chosen : pages[0]
  return (
    <Panel kind="preview" title={`What ${row.shopper.name} sees`}>
      <SegmentedControl label="Page" options={pages.map((p) => ({ id: p, label: pageLabels[p].en }))} value={page} onChange={setChosen} />
      <PaneBanner shopper={row.shopper} page={page} />
    </Panel>
  )
}

function PaneBanner({ shopper, page }: { shopper: Shopper; page: PageContext }) {
  const { lang } = useStore()
  const { decision, copy, slides } = useBanner(shopper, page)
  const caption = decision.rule ? (
    <>
      <strong>{decision.rule.name}</strong> wins on {pageLabels[page].en}.
    </>
  ) : page === 'home' ? (
    <>No case fits, so the editorial slider shows.</>
  ) : (
    <>No case fits, so the grid starts with products.</>
  )
  return (
    <>
      <div className="preview-pane__stage">
        {page === 'home' ? (
          <span className="mini">
            <Banner match={decision.match} layout={decision.rule?.layout ?? null} copy={copy} lang={lang} />
          </span>
        ) : decision.match ? (
          <div className="preview-pane__promo">
            <PromoCard slide={slides[0]} lang={lang} />
          </div>
        ) : (
          <p className="preview-pane__caption">No banner on this page.</p>
        )}
      </div>
      <p className="preview-pane__caption">{caption}</p>
    </>
  )
}
