import { useState } from 'react'
import { Banner } from '../../components/Banner'
import { productById, products } from '../../data/catalog'
import { paramLabels } from '../../data/rules'
import { evaluate } from '../../engine/evaluate'
import type { BannerLayout, CaseType, PageContext } from '../../engine/types'
import { PAGES, pageLabels, useStore } from '../../state/store'
import { useBanner } from '../../state/useBanner'

const productLabel = (id?: string) => {
  const p = id ? productById.get(id) : undefined
  return p ? `${p.title}, ${p.shade.name}` : 'see storefront'
}

const layouts: { id: BannerLayout; label: string }[] = [
  { id: 'spotlight', label: 'Spotlight: one product' },
  { id: 'pair', label: 'Pair: owned product + suggestion' },
  { id: 'refill', label: 'Refill: same shade again' },
]

export function Cases() {
  const { rules, updateRule, shoppers } = useStore()
  const sorted = [...rules].sort((a, b) => b.priority - a.priority)
  const [selected, setSelected] = useState<CaseType>(sorted[0].id)
  const rule = rules.find((r) => r.id === selected)!

  // Who does this case reach, and where?
  const reach = shoppers.map((s) => {
    const results = PAGES.map((p) => ({ page: p, d: evaluate(s, p, rules, products) }))
    const wonOn = results.filter((r) => r.d.rule?.id === rule.id).map((r) => r.page)
    const entry = results[0].d.trace.find((t) => t.caseId === rule.id)!
    return { shopper: s, wonOn, entry }
  })
  const firstWin = reach.find((r) => r.wonOn.length)

  return (
    <div className="admin-page admin-split">
      <nav className="case-list" aria-label="Cases by priority">
        <h1>Cases</h1>
        <p className="muted">Checked from top to bottom. The first case that fits the page wins.</p>
        <ul>
          {sorted.map((r) => (
            <li key={r.id}>
              <button className={r.id === selected ? 'is-active' : ''} aria-current={r.id === selected} onClick={() => setSelected(r.id)}>
                <span className="case-list__prio">{r.priority}</span>
                <span className="case-list__name">{r.name}</span>
                {!r.enabled && <span className="pill">Off</span>}
              </button>
            </li>
          ))}
        </ul>
      </nav>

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
          <label className="field">
            <span>Priority</span>
            <div className="field__row">
              <input type="range" min={0} max={100} value={rule.priority} onChange={(e) => updateRule(rule.id, { priority: +e.target.value })} />
              <output>{rule.priority}</output>
            </div>
          </label>

          {Object.entries(rule.params).map(([k, v]) => (
            <label className="field" key={k}>
              <span>{paramLabels[k]?.label ?? k}</span>
              <div className="field__row">
                <input type="number" min={0} value={v} onChange={(e) => updateRule(rule.id, { params: { ...rule.params, [k]: +e.target.value } })} />
                <span className="muted">{paramLabels[k]?.unit}</span>
              </div>
            </label>
          ))}

          <label className="field">
            <span>Don’t repeat for</span>
            <div className="field__row">
              <input type="number" min={0} value={rule.cooldownDays} onChange={(e) => updateRule(rule.id, { cooldownDays: +e.target.value })} />
              <span className="muted">days</span>
            </div>
          </label>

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
            <div className="checks">
              {PAGES.map((p: PageContext) => (
                <label key={p}>
                  <input
                    type="checkbox"
                    checked={rule.placements.includes(p)}
                    onChange={(e) =>
                      updateRule(rule.id, {
                        placements: e.target.checked ? [...rule.placements, p] : rule.placements.filter((x) => x !== p),
                      })
                    }
                  />
                  {pageLabels[p].en}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <h3 className="editor__sub">Who gets it right now</h3>
        <ul className="reach">
          {reach.map(({ shopper, wonOn, entry }) => (
            <li key={shopper.id} className={wonOn.length ? 'is-win' : ''}>
              <strong>{shopper.name}</strong>
              <span>
                {wonOn.length
                  ? `Shown on ${wonOn.map((p) => pageLabels[p].en).join(', ')}: ${productLabel(entry.match?.productId)}`
                  : entry.detail}
              </span>
            </li>
          ))}
        </ul>

        {firstWin && (
          <>
            <h3 className="editor__sub">Preview for {firstWin.shopper.name}</h3>
            <PreviewFor shopperId={firstWin.shopper.id} page={firstWin.wonOn.includes('home') ? 'home' : firstWin.wonOn[0]} />
          </>
        )}
      </section>
    </div>
  )
}

function PreviewFor({ shopperId, page }: { shopperId: string; page: PageContext }) {
  const { shoppers, lang } = useStore()
  const { decision, copy } = useBanner(shoppers.find((s) => s.id === shopperId)!, page)
  return (
    <div className="mini">
      <Banner match={decision.match} layout={decision.rule?.layout ?? null} copy={copy} lang={lang} interactive={false} />
    </div>
  )
}
