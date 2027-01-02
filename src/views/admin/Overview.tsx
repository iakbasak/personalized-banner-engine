import { useMemo, useState } from 'react'
import { AttentionCallout } from '../../blocks/AttentionCallout'
import { ComparisonBars } from '../../components/ComparisonBars'
import { DataTable, NoValue, RowLink, TwoLines, type SortState } from '../../components/DataTable'
import { FilterRow } from '../../components/FilterRow'
import { PageHeader } from '../../components/PageHeader'
import { Panel } from '../../components/Panel'
import { SegmentedControl } from '../../components/SegmentedControl'
import { sortRows } from '../../components/sortRows'
import { StatCard } from '../../components/StatCard'
import { StatusPill } from '../../components/StatusPill'
import { TrendChart } from '../../components/TrendChart'
import { products } from '../../data/catalog'
import { allCases, pct, previousRange, rangeDates, ranges, series, sum, type RangeId, type Totals } from '../../data/daily'
import { editorialBaseline } from '../../data/metrics'
import { evaluate } from '../../engine/evaluate'
import type { CaseType } from '../../engine/types'
import { PAGES } from '../../state/pages'
import { useStore } from '../../state/useStore'

const fmt = (n: number) => Math.round(n).toLocaleString('en-US')
const money = (n: number) => (n >= 10000 ? `$${(n / 1000).toFixed(1)}k` : `$${fmt(n)}`)
const fmtDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
/** Below this many impressions in the range, a case's uplift is too noisy to read. */
const MIN_IMPRESSIONS = 3000

type SortKey = 'priority' | 'impressions' | 'ctr' | 'uplift' | 'revenue'

export function Overview() {
  const { rules, shoppers, copy, go } = useStore()
  const [range, setRange] = useState<RangeId>('last28')
  const [sort, setSort] = useState<SortState<SortKey>>({ key: 'priority', desc: true })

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

  const measured = rules.map((rule) => {
    const t = perCase[rule.id as CaseType]
    const c = pct(t.clicks, t.impressions)
    const h = pct(t.holdoutClicks, t.holdoutImpressions)
    return { rule, t, ctr: c, holdout: h, uplift: h ? ((c - h) / h) * 100 : 0, conv: pct(t.orders, t.impressions), hConv: pct(t.holdoutOrders, t.holdoutImpressions) }
  })
  const rows = sortRows(measured, sort, (x, key) => (key === 'priority' ? x.rule.priority : key === 'impressions' ? x.t.impressions : key === 'revenue' ? x.t.revenue : x[key]))
  const maxCtr = Math.max(...rows.map((x) => Math.max(x.ctr, x.holdout)))

  return (
    <div className="admin-page">
      <PageHeader title="Overview">How personalised banners perform against a 10% holdout that sees the editorial banner. Results are simulated.</PageHeader>

      <FilterRow count={`${fmtDate(r.from)} – ${fmtDate(r.to)}, compared with ${fmtDate(prev.from)} – ${fmtDate(prev.to)}`}>
        <SegmentedControl label="Date range" options={ranges} value={range} onChange={setRange} />
      </FilterRow>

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
          <DataTable
            compact
            label="Click-through per day"
            rows={trend}
            rowKey={(d) => d.date.toISOString()}
            columns={[
              { key: 'day', label: 'Day', cell: (d) => fmtDate(d.date) },
              { key: 'ctr', label: 'Personalised', numeric: true, cell: (d) => `${d.ctr.toFixed(1)}%` },
              { key: 'holdout', label: 'Holdout', numeric: true, cell: (d) => `${d.holdoutCtr.toFixed(1)}%` },
            ]}
          />
        </details>
      </Panel>

      <Panel title="By case" hint="Select a column to sort">
        <DataTable
          rows={rows}
          rowKey={(r) => r.rule.id}
          sort={sort}
          onSort={setSort}
          isOff={(r) => !r.rule.enabled}
          columns={[
            {
              key: 'priority',
              label: 'Case',
              sortable: true,
              cell: ({ rule }) => (
                <TwoLines sub={`Priority ${rule.priority}`}>
                  <RowLink onClick={() => go({ view: 'admin', tab: 'cases' })}>{rule.name}</RowLink>
                  {!rule.enabled && <StatusPill status="off">Off</StatusPill>}
                </TwoLines>
              ),
            },
            { key: 'impressions', label: 'Impressions', sortable: true, numeric: true, cell: (r) => fmt(r.t.impressions) },
            {
              key: 'ctr',
              label: 'Click-through vs holdout',
              sortable: true,
              cell: ({ rule, t, ctr: c, holdout }) => (
                <ComparisonBars
                  name={rule.name}
                  rate={c}
                  clicks={t.clicks}
                  views={t.impressions}
                  reference={{ rate: holdout, clicks: t.holdoutClicks, views: t.holdoutImpressions }}
                  max={maxCtr}
                  minViews={MIN_IMPRESSIONS}
                />
              ),
            },
            {
              key: 'uplift',
              label: 'Uplift',
              sortable: true,
              numeric: true,
              cell: ({ t, uplift: u }) =>
                t.impressions < MIN_IMPRESSIONS ? (
                  <StatusPill status="warning" title={`Under ${fmt(MIN_IMPRESSIONS)} impressions in this range`}>
                    Too early
                  </StatusPill>
                ) : (
                  <strong>+{u.toFixed(0)}%</strong>
                ),
            },
            {
              key: 'conversion',
              label: 'Conversion',
              numeric: true,
              cell: ({ conv, hConv }) => (
                <>
                  {conv.toFixed(1)}% <span className="muted">vs {hConv.toFixed(1)}%</span>
                </>
              ),
            },
            { key: 'revenue', label: 'Revenue', sortable: true, numeric: true, cell: (r) => money(r.t.revenue) },
            { key: 'slots', label: 'Live slots', numeric: true, title: 'Demo shoppers × pages where this case wins right now', cell: (r) => wins(r.rule.id) },
          ]}
          footer={[
            'Editorial fallback',
            <NoValue key="impressions" />,
            <span key="why" className="muted">
              Shown when nothing matches or personalisation is off
            </span>,
            <NoValue key="uplift" />,
            `${editorialBaseline.conversion}%`,
            <NoValue key="revenue" />,
            fallback,
          ]}
        />
        <p className="legend">
          <span className="legend__item">
            <i className="legend__swatch" /> Personalised
          </span>
          <span className="legend__item">
            <i className="legend__swatch legend__swatch--holdout" /> Holdout: 10% of eligible shoppers see the editorial banner instead.
          </span>
        </p>
        <p className="muted legend-note">
          Live slots counts {shoppers.length} demo shoppers across {PAGES.length} pages, using the rules as they are set now. Switched-off cases are left out of the totals above.
        </p>
      </Panel>
    </div>
  )
}
