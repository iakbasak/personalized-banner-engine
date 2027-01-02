import { PageHeader } from '../../components/PageHeader'
import { Panel } from '../../components/Panel'
import { SegmentedControl } from '../../components/SegmentedControl'
import { StatCard } from '../../components/StatCard'
import { StatusPill } from '../../components/StatusPill'
import { AttentionCallout } from '../../blocks/AttentionCallout'
import { SortTh } from '../../components/SortTh'
import { useMemo, useState } from 'react'
import { TrendChart } from '../../components/TrendChart'
import { products } from '../../data/catalog'
import { allCases, pct, previousRange, rangeDates, ranges, series, sum, type RangeId, type Totals } from '../../data/daily'
import { editorialBaseline } from '../../data/metrics'
import { evaluate } from '../../engine/evaluate'
import type { CaseType } from '../../engine/types'
import { useStore } from '../../state/useStore'
import { PAGES } from '../../state/pages'

const fmt = (n: number) => Math.round(n).toLocaleString('en-US')
const money = (n: number) => (n >= 10000 ? `$${(n / 1000).toFixed(1)}k` : `$${fmt(n)}`)
const fmtDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
/** Below this many impressions in the range, a case's uplift is too noisy to read. */
const MIN_IMPRESSIONS = 3000

type SortKey = 'priority' | 'impressions' | 'ctr' | 'uplift' | 'revenue'

export function Overview() {
  const { rules, shoppers, copy, go } = useStore()
  const [range, setRange] = useState<RangeId>('last28')
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: 'priority', desc: true })

  const r = rangeDates(range)
  const prev = previousRange(r)
  const live = rules.filter((x) => x.enabled).map((x) => x.id as CaseType)

  // Simulated totals only change with the range and the set of live cases.
  const liveKey = live.join()
  const { now, before, trend, perCase } = useMemo(() => {
    const ids = liveKey ? (liveKey.split(',') as CaseType[]) : allCases
    const cur = rangeDates(range)
    const last = previousRange(cur)
    return {
      now: sum(ids, cur),
      before: sum(ids, last),
      trend: series(ids, cur),
      perCase: Object.fromEntries(allCases.map((c) => [c, sum([c], cur)])) as Record<CaseType, Totals>,
    }
  }, [range, liveKey])

  const ctr = pct(now.clicks, now.impressions)
  const hCtr = pct(now.holdoutClicks, now.holdoutImpressions)
  const prevCtr = pct(before.clicks, before.impressions)
  const uplift = hCtr ? ((ctr - hCtr) / hCtr) * 100 : 0
  const prevUplift = (() => {
    const h = pct(before.holdoutClicks, before.holdoutImpressions)
    return h ? ((prevCtr - h) / h) * 100 : 0
  })()

  // Live: on how many (shopper × page) slots does each case win right now?
  const slots = shoppers.flatMap((s) => PAGES.map((p) => evaluate(s, p, rules, products)))
  const wins = (id: string) => slots.filter((d) => d.rule?.id === id).length
  const fallback = slots.filter((d) => !d.match).length

  // What needs a person's attention, most urgent first.
  const pendingCopy = copy.reduce((n, e) => n + e.variants.filter((v) => v.status === 'pending').length, 0)
  const off = rules.filter((x) => !x.enabled)
  const thin = rules.filter((x) => x.enabled && perCase[x.id as CaseType].impressions < MIN_IMPRESSIONS)
  const attention = [
    pendingCopy > 0 && {
      text: `${pendingCopy} copy draft${pendingCopy > 1 ? 's' : ''} waiting for review. Nothing goes live until someone approves it.`,
      action: 'Review copy',
      onAction: () => go({ view: 'admin', tab: 'copy' }),
    },
    off.length > 0 && {
      text: `${off.map((x) => x.name).join(', ')} ${off.length > 1 ? 'are' : 'is'} switched off, so those shoppers see the editorial banner.`,
      action: 'Open cases',
      onAction: () => go({ view: 'admin', tab: 'cases' }),
    },
    thin.length > 0 && {
      text: `Not enough data yet for ${thin.map((x) => x.name).join(', ')} in this range (under ${fmt(MIN_IMPRESSIONS)} impressions). Read its uplift over a longer range.`,
      action: 'Last 28 days',
      onAction: () => setRange('last28'),
    },
  ].filter((x) => x !== false)

  const rows = rules
    .map((rule) => {
      const t = perCase[rule.id as CaseType]
      const c = pct(t.clicks, t.impressions)
      const h = pct(t.holdoutClicks, t.holdoutImpressions)
      return { rule, t, ctr: c, holdout: h, uplift: h ? ((c - h) / h) * 100 : 0, conv: pct(t.orders, t.impressions), hConv: pct(t.holdoutOrders, t.holdoutImpressions) }
    })
    .sort((a, b) => {
      const v = (x: typeof a) =>
        sort.key === 'priority' ? x.rule.priority : sort.key === 'impressions' ? x.t.impressions : sort.key === 'ctr' ? x.ctr : sort.key === 'uplift' ? x.uplift : x.t.revenue
      return (v(a) - v(b)) * (sort.desc ? -1 : 1)
    })
  const maxCtr = Math.max(...rows.map((x) => Math.max(x.ctr, x.holdout)))

  return (
    <div className="admin-page">
      <PageHeader title="Overview">How personalised banners perform against a 10% holdout that sees the editorial banner. Results are simulated.</PageHeader>

      <div className="filter-row">
        <SegmentedControl label="Date range" options={ranges} value={range} onChange={setRange} />
        <span className="filter-row__count">
          {fmtDate(r.from)} – {fmtDate(r.to)}, compared with {fmtDate(prev.from)} – {fmtDate(prev.to)}
        </span>
      </div>

      <AttentionCallout items={attention} />

      <section className="kpis" aria-label="Summary">
        <StatCard
          label="Click-through"
          icon="click"
          value={`${ctr.toFixed(1)}%`}
          note={`Holdout ${hCtr.toFixed(1)}%, editorial banner ${editorialBaseline.ctr}%`}
          change={{ now: ctr, before: prevCtr, points: true }}
        />
        <StatCard
          label="Uplift over holdout"
          icon="uplift"
          value={`+${uplift.toFixed(0)}%`}
          note="More clicks than the same shoppers would give the editorial banner"
          change={{ now: uplift, before: prevUplift, points: true }}
        />
        <StatCard
          label="Personalised impressions"
          icon="views"
          value={fmt(now.impressions)}
          note={`${fmt(now.impressions / r.days)} a day`}
          change={{ now: now.impressions, before: before.impressions }}
        />
        <StatCard label="Attributed revenue" icon="revenue" value={money(now.revenue)} note="Orders that started on a personalised banner" change={{ now: now.revenue, before: before.revenue }} />
      </section>

      <Panel title="Click-through per day" hint="Move across the chart to read a day">
        <TrendChart data={trend} />
        <details className="panel__table">
          <summary>Show daily numbers</summary>
          <table className="table table--compact">
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col" className="num">
                  Personalised
                </th>
                <th scope="col" className="num">
                  Holdout
                </th>
              </tr>
            </thead>
            <tbody>
              {trend.map((d) => (
                <tr key={d.date.toISOString()}>
                  <th scope="row">{fmtDate(d.date)}</th>
                  <td className="num">{d.ctr.toFixed(1)}%</td>
                  <td className="num">{d.holdoutCtr.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </Panel>

      <Panel title="By case" hint="Select a column to sort">
        <table className="table">
          <thead>
            <tr>
              <SortTh k="priority" sort={sort} onSort={setSort}>
                Case
              </SortTh>
              <SortTh k="impressions" sort={sort} onSort={setSort} className="num">
                Impressions
              </SortTh>
              <SortTh k="ctr" sort={sort} onSort={setSort}>
                Click-through vs holdout
              </SortTh>
              <SortTh k="uplift" sort={sort} onSort={setSort} className="num">
                Uplift
              </SortTh>
              <th scope="col" className="num">
                Conversion
              </th>
              <SortTh k="revenue" sort={sort} onSort={setSort} className="num">
                Revenue
              </SortTh>
              <th scope="col" className="num" title="Demo shoppers × pages where this case wins right now">
                Live slots
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ rule, t, ctr: c, holdout: h, uplift: u, conv, hConv }) => {
              const thinData = t.impressions < MIN_IMPRESSIONS
              return (
                <tr key={rule.id} className={rule.enabled ? '' : 'is-off'}>
                  <th scope="row">
                    <button className="table__link" onClick={() => go({ view: 'admin', tab: 'cases' })}>
                      {rule.name}
                    </button>
                    {!rule.enabled && <StatusPill status="off">Off</StatusPill>}
                    <span className="table__sub">Priority {rule.priority}</span>
                  </th>
                  <td className="num">{fmt(t.impressions)}</td>
                  <td>
                    <div className="bars" tabIndex={0} aria-label={`${rule.name}: ${c.toFixed(1)}% click-through against ${h.toFixed(1)}% holdout`}>
                      <span className="bars__bar" style={{ width: `${(c / maxCtr) * 100}%` }}>
                        {c.toFixed(1)}%
                      </span>
                      <span className="bars__bar bars__bar--holdout" style={{ width: `${(h / maxCtr) * 100}%` }}>
                        {h.toFixed(1)}%
                      </span>
                      <span className="bars__tip" role="tooltip">
                        <span className="bars__tip-title">{rule.name}</span>
                        <span className="bars__tip-row">
                          <i className="bars__key" />
                          Personalised <strong>{c.toFixed(1)}%</strong>
                          <small>
                            {fmt(t.clicks)} clicks from {fmt(t.impressions)} views
                          </small>
                        </span>
                        <span className="bars__tip-row">
                          <i className="bars__key bars__key--holdout" />
                          Holdout <strong>{h.toFixed(1)}%</strong>
                          <small>
                            {fmt(t.holdoutClicks)} clicks from {fmt(t.holdoutImpressions)} views
                          </small>
                        </span>
                        <span className="bars__tip-foot">
                          {thinData ? (
                            'Too early to call: fewer than ' + fmt(MIN_IMPRESSIONS) + ' views.'
                          ) : (
                            <>
                              <strong>{h ? (c / h).toFixed(1) : '–'}×</strong> the holdout’s click-through
                            </>
                          )}
                        </span>
                      </span>
                    </div>
                  </td>
                  <td className="num">
                    {thinData ? (
                      <StatusPill status="warning" title={`Under ${fmt(MIN_IMPRESSIONS)} impressions in this range`}>
                        Too early
                      </StatusPill>
                    ) : (
                      <strong>+{u.toFixed(0)}%</strong>
                    )}
                  </td>
                  <td className="num">
                    {conv.toFixed(1)}% <span className="muted">vs {hConv.toFixed(1)}%</span>
                  </td>
                  <td className="num">{money(t.revenue)}</td>
                  <td className="num">{wins(rule.id)}</td>
                </tr>
              )
            })}
            <tr className="is-fallback">
              <th scope="row">Editorial fallback</th>
              <td className="num">–</td>
              <td className="muted">Shown when nothing matches or personalisation is off</td>
              <td className="num">–</td>
              <td className="num">{editorialBaseline.conversion}%</td>
              <td className="num">–</td>
              <td className="num">{fallback}</td>
            </tr>
          </tbody>
        </table>
        <p className="legend">
          <span className="legend__swatch" /> Personalised
          <span className="legend__swatch legend__swatch--holdout" /> Holdout: 10% of eligible shoppers see the editorial banner instead.
        </p>
        <p className="muted legend-note">
          Live slots counts {shoppers.length} demo shoppers across {PAGES.length} pages, using the rules as they are set now. Switched-off cases are left out of the totals above.
        </p>
      </Panel>
    </div>
  )
}
