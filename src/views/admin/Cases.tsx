import { SortTh } from '../../components/SortTh'
import { useMemo, useState } from 'react'
import { Banner } from '../../components/Banner'
import { productById, products } from '../../data/catalog'
import { paramLabels } from '../../data/rules'
import { evaluate } from '../../engine/evaluate'
import type { BannerLayout, CaseType, PageContext, Shopper, TraceEntry } from '../../engine/types'
import { useStore } from '../../state/useStore'
import { PAGES, pageLabels } from '../../state/pages'
import { useBanner } from '../../state/useBanner'
import { PromoCard } from '../Storefront'
import { ChoiceChips } from '../../components/ChoiceChips'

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
  const { rules, updateRule, shoppers } = useStore()
  const sorted = [...rules].sort((a, b) => b.priority - a.priority)
  const [selected, setSelected] = useState<CaseType>(sorted[0].id)
  const rule = rules.find((r) => r.id === selected)!
  const [show, setShow] = useState<Show>('all')
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({
    key: 'reason',
    desc: true,
  })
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
  const visible = rows
    .filter((r) => (show === 'all' ? true : show === 'gets' ? r.wonOn.length > 0 : r.wonOn.length === 0))
    .sort((a, b) => {
      const v = (r: Row): string | number =>
        sort.key === 'name' ? r.shopper.name : sort.key === 'reason' ? r.wonOn.length * 10 + (r.entry.match ? 1 : 0) : sort.key === 'product' ? (r.product?.title ?? '~') : (r.signal?.daysAgo ?? 9999)
      const x = v(a),
        y = v(b)
      const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))
      return sort.key === 'date' ? (sort.desc ? c : -c) : sort.desc ? -c : c
    })

  // The previewed shopper: the one picked in the table, else the first who gets this case.
  const current = rows.find((r) => r.shopper.id === picked) ?? gets[0] ?? rows[0]

  const num = (v: number, set: (n: number) => void, unit: string, label: string) => (
    <span className="input-group">
      <input className="input-group__input" type="number" min={0} value={v} aria-label={label} onChange={(e) => set(+e.target.value)} />
      <span className="input-group__unit">{unit}</span>
    </span>
  )

  return (
    <div className="admin-page admin-page--wide admin-split">
      <nav className="case-list" aria-label="Cases by priority">
        <h1>Cases</h1>
        <p className="muted">Checked from top to bottom. The first case that fits the page wins.</p>
        <ul>
          {sorted.map((r) => (
            <li key={r.id}>
              <button
                className={r.id === selected ? 'is-active' : ''}
                aria-current={r.id === selected}
                onClick={() => {
                  setSelected(r.id)
                  setPicked(null)
                }}
              >
                <span className="case-list__prio">{r.priority}</span>
                <span className="case-list__name">{r.name}</span>
                {!r.enabled && <span className="pill">Off</span>}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="admin-split__main">
        <section className="editor" aria-label={`Edit ${rule.name}`}>
          <header className="editor__head">
            <div>
              <h2>{rule.name}</h2>
              <p className="muted">{rule.description}</p>
            </div>
            <label className="switch">
              <input type="checkbox" checked={rule.enabled} onChange={(e) => updateRule(rule.id, { enabled: e.target.checked })} />
              <span>{rule.enabled ? 'On' : 'Off'}</span>
            </label>
          </header>

          <div className="fields">
            <label className="field field--range">
              <span>Priority</span>
              <div className="field__row">
                <input type="range" min={0} max={100} value={rule.priority} onChange={(e) => updateRule(rule.id, { priority: +e.target.value })} />
                <output>{rule.priority}</output>
              </div>
            </label>

            {Object.entries(rule.params).map(([k, v]) => (
              <div className="field" key={k}>
                <span>{paramLabels[k]?.label ?? k}</span>
                {num(v, (n) => updateRule(rule.id, { params: { ...rule.params, [k]: n } }), paramLabels[k]?.unit ?? '', paramLabels[k]?.label ?? k)}
              </div>
            ))}

            <div className="field">
              <span>Don’t repeat for</span>
              {num(rule.cooldownDays, (n) => updateRule(rule.id, { cooldownDays: n }), 'days', 'Don’t repeat for')}
            </div>

            <label className="field">
              <span>Banner layout</span>
              <select value={rule.layout} onChange={(e) => updateRule(rule.id, { layout: e.target.value as BannerLayout })}>
                {layouts.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>

            <fieldset className="field">
              <legend>Show on</legend>
              <ChoiceChips label="Show on" options={PAGES.map((p) => ({ id: p, label: pageLabels[p].en }))} value={rule.placements} onChange={(placements) => updateRule(rule.id, { placements })} />
            </fieldset>
          </div>
        </section>

        <div className="split">
          <section className="panel" aria-labelledby="reach-title">
            <header className="panel__head panel__head--tools">
              <h2 id="reach-title">Who gets it right now</h2>
              <div className="panel__tools">
                <div className="fseg" role="group" aria-label="Show shoppers">
                  {(
                    [
                      ['all', 'All'],
                      ['gets', 'Gets it'],
                      ['not', 'Doesn’t'],
                    ] as const
                  ).map(([id, label]) => (
                    <button key={id} aria-pressed={show === id} onClick={() => setShow(id)}>
                      {label}
                    </button>
                  ))}
                </div>
                <span className="panel__hint">
                  {gets.length} of {rows.length} shoppers
                </span>
              </div>
            </header>
            <table className="table table--select table--fixed">
              <colgroup>
                <col style={{ width: '14%' }} />
                <col style={{ width: '36%' }} />
                <col style={{ width: '36%' }} />
                <col style={{ width: '14%' }} />
              </colgroup>
              <thead>
                <tr>
                  <SortTh k="name" sort={sort} onSort={setSort}>
                    Shopper
                  </SortTh>
                  <SortTh k="reason" sort={sort} onSort={setSort}>
                    Reason
                  </SortTh>
                  <SortTh k="product" sort={sort} onSort={setSort}>
                    Product
                  </SortTh>
                  <SortTh k="date" sort={sort} onSort={setSort} className="num">
                    Date
                  </SortTh>
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => {
                  const isSel = r.shopper.id === current.shopper.id
                  const open = () => setPicked(r.shopper.id)
                  return (
                    <tr key={r.shopper.id} aria-selected={isSel} tabIndex={0} onClick={open} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}>
                      <th scope="row">{r.shopper.name}</th>
                      <td>
                        {r.wonOn.length ? (
                          <>
                            <span className="pill pill--system">Shown</span>
                            <span className="table__sub">on {r.wonOn.map((p) => pageLabels[p].en).join(', ')}</span>
                          </>
                        ) : (
                          <>
                            <span className="pill">{!r.shopper.consent ? 'Opted out' : r.entry.status === 'matched' ? 'Outranked' : 'Not now'}</span>
                            <span className="table__sub cell-clip" title={r.entry.detail}>
                              {r.entry.detail}
                            </span>
                          </>
                        )}
                      </td>
                      <td>
                        {r.product ? (
                          <>
                            <span className="cell-clip" title={r.product.title}>
                              {r.product.title}
                            </span>
                            <span className="table__sub cell-clip">{r.product.shade}</span>
                          </>
                        ) : (
                          <span className="table__muted">–</span>
                        )}
                      </td>
                      <td className="num">
                        {r.signal ? (
                          <>
                            {fmtDate(r.signal.daysAgo)}
                            <span className="table__sub">{r.signal.label}</span>
                          </>
                        ) : (
                          <span className="table__muted">–</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </section>

          <PreviewPane row={current} placements={rule.placements} />
        </div>
      </div>
    </div>
  )
}

/** What the selected shopper sees, on the page you pick. */
function PreviewPane({ row, placements }: { row: Row; placements: PageContext[] }) {
  const pages = row.wonOn.length ? row.wonOn : placements.length ? placements : (['home'] as PageContext[])
  const [chosen, setChosen] = useState<PageContext | null>(null)
  const page = chosen && pages.includes(chosen) ? chosen : pages[0]
  return (
    <aside className="panel preview-pane" aria-labelledby="pane-title">
      <header className="panel__head">
        <h2 id="pane-title">What {row.shopper.name} sees</h2>
      </header>
      <div className="fseg" role="group" aria-label="Page">
        {pages.map((p) => (
          <button key={p} aria-pressed={p === page} onClick={() => setChosen(p)}>
            {pageLabels[p].en}
          </button>
        ))}
      </div>
      <PaneBanner shopper={row.shopper} page={page} />
    </aside>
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
            <Banner match={decision.match} layout={decision.rule?.layout ?? null} copy={copy} lang={lang} interactive={false} />
          </span>
        ) : decision.match ? (
          <div className="preview-pane__promo">
            <PromoCard
              slide={slides[0]}
              lang={lang}
              interactive={false}
              why={
                <span className="why-pop why-pop--on-colour">
                  <span className="why-pop__trigger">Why am I seeing this?</span>
                </span>
              }
            />
          </div>
        ) : (
          <p className="preview-pane__caption">No banner on this page.</p>
        )}
      </div>
      <p className="preview-pane__caption">{caption}</p>
    </>
  )
}
