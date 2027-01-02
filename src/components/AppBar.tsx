import { productById, products } from '../data/catalog'
import { evaluate } from '../engine/evaluate'
import type { CaseRule, PageContext, Shopper } from '../engine/types'
import { useStore } from '../state/useStore'
import { Button } from './Button'
import { SegmentedControl } from './SegmentedControl'

/** Switching shopper opens the category where their strongest suggestion lives (Emma → lips, Olivia → eyes). No suggestion → home. */
function landingPage(shopper: Shopper, rules: CaseRule[]): PageContext {
  const m = evaluate(shopper, 'home', rules, products).match
  return (m && productById.get(m.productId)?.category) || 'home'
}

/** The dark frame around the demo: what you look at, and as whom. Guideline: design/components/AppBar.md. */
export function AppBar() {
  const s = useStore()
  return (
    <header className="demobar">
      <span className="demobar__label">View by:</span>
      <SegmentedControl
        label="View by"
        ground="dark"
        options={[
          { id: 'store', label: 'Storefront' },
          { id: 'admin', label: 'Admin' },
          { id: 'system', label: 'Design system' },
        ]}
        value={s.view}
        onChange={(view) => s.go({ view })}
      />

      {s.view === 'store' && (
        <nav className="shoppers" aria-label="Shopping as">
          <span className="shoppers__label">Shopping as</span>
          {s.shoppers.map((p) => (
            <button
              key={p.id}
              title={p.summary}
              className={p.id === s.shopperId ? 'is-active' : ''}
              aria-current={p.id === s.shopperId}
              onClick={() => s.go({ shopperId: p.id, page: landingPage(p, s.rules) })}
            >
              {p.name}
              {!p.consent && <span className="shoppers__flag" aria-label="personalisation off" />}
            </button>
          ))}
        </nav>
      )}

      <div className="demobar__tools">
        {s.isDirty && (
          <Button variant="quiet" size="small" onClick={s.resetAll}>
            Reset demo
          </Button>
        )}
      </div>
    </header>
  )
}
