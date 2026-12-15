import { products } from '../../data/catalog'
import { editorialBaseline, metrics } from '../../data/metrics'
import { evaluate } from '../../engine/evaluate'
import { PAGES, useStore } from '../../state/store'

const fmt = (n: number) => n.toLocaleString('en-US')
const tl = (n: number) => `${(n / 1000).toFixed(0)}k TL`

export function Overview() {
  const { rules, shoppers, go } = useStore()
  const sorted = [...rules].sort((a, b) => b.priority - a.priority)

  // Live: on how many (shopper × page) slots does each case win right now?
  const slots = shoppers.flatMap((s) => PAGES.map((p) => evaluate(s, p, rules, products)))
  const wins = (id: string) => slots.filter((d) => d.rule?.id === id).length
  const fallback = slots.filter((d) => !d.match).length

  const total = Object.values(metrics).reduce(
    (acc, m) => ({ impressions: acc.impressions + m.impressions, revenue: acc.revenue + m.revenue, clicks: acc.clicks + (m.impressions * m.ctr) / 100 }),
    { impressions: 0, revenue: 0, clicks: 0 },
  )
  const blendedCtr = (total.clicks / total.impressions) * 100
  const maxCtr = Math.max(...Object.values(metrics).map((m) => m.ctr))

  return (
    <div className="admin-page">
      <header className="admin-page__head">
        <div>
          <h1>Overview</h1>
          <p className="muted">Last 28 days. Results are simulated; live coverage is computed from the demo shoppers.</p>
        </div>
      </header>

      <section className="stats" aria-label="Summary">
        <div>
          <span className="stats__value">{blendedCtr.toFixed(1)}%</span>
          <span className="stats__label">click-through on personalised banners, against {editorialBaseline.ctr}% for the editorial banner</span>
        </div>
        <div>
          <span className="stats__value">{fmt(total.impressions)}</span>
          <span className="stats__label">personalised impressions</span>
        </div>
        <div>
          <span className="stats__value">{tl(total.revenue)}</span>
          <span className="stats__label">revenue from orders that started on a personalised banner</span>
        </div>
      </section>

      <table className="table">
        <thead>
          <tr>
            <th scope="col">Case</th>
            <th scope="col">Priority</th>
            <th scope="col">Click-through vs holdout</th>
            <th scope="col" className="num">Conversion</th>
            <th scope="col" className="num">Revenue</th>
            <th scope="col" className="num">Live slots won</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => {
            const m = metrics[r.id]
            return (
              <tr key={r.id} className={r.enabled ? '' : 'is-off'}>
                <th scope="row">
                  <button className="link" onClick={() => go({ view: 'admin', tab: 'cases' })}>
                    {r.name}
                  </button>
                  {!r.enabled && <span className="pill">Off</span>}
                </th>
                <td className="num">{r.priority}</td>
                <td>
                  <div className="bars" aria-label={`${m.ctr}% against ${m.holdoutCtr}% holdout`}>
                    <span className="bars__bar" style={{ width: `${(m.ctr / maxCtr) * 100}%` }}>
                      {m.ctr}%
                    </span>
                    <span className="bars__bar bars__bar--holdout" style={{ width: `${(m.holdoutCtr / maxCtr) * 100}%` }}>
                      {m.holdoutCtr}%
                    </span>
                  </div>
                </td>
                <td className="num">
                  {m.conversion}% <span className="muted">vs {m.holdoutConversion}%</span>
                </td>
                <td className="num">{tl(m.revenue)}</td>
                <td className="num">{wins(r.id)}</td>
              </tr>
            )
          })}
          <tr className="is-fallback">
            <th scope="row">Editorial fallback</th>
            <td className="num">–</td>
            <td className="muted">Shown when nothing matches or consent is off</td>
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
        Live slots won counts {shoppers.length} demo shoppers across {PAGES.length} pages, using the rules as they are set now.
      </p>
    </div>
  )
}
