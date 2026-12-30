import { Button } from './components/Button'
import { useStore, type AdminTab } from './state/useStore'
import { DesignSystem } from './views/DesignSystem'
import { Storefront } from './views/Storefront'
import { Cases } from './views/admin/Cases'
import { Copy } from './views/admin/Copy'
import { Overview } from './views/admin/Overview'
import { Preview } from './views/admin/Preview'
import { productById, products } from './data/catalog'
import { evaluate } from './engine/evaluate'
import type { CaseRule, PageContext, Shopper } from './engine/types'

/** Switching shopper opens the category where their strongest suggestion lives (Emma → lips, Olivia → eyes). No suggestion → home. */
function landingPage(shopper: Shopper, rules: CaseRule[]): PageContext {
  const m = evaluate(shopper, 'home', rules, products).match
  return (m && productById.get(m.productId)?.category) || 'home'
}

const tabs: { id: AdminTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'cases', label: 'Cases' },
  { id: 'copy', label: 'Copy' },
  { id: 'preview', label: 'Preview' },
]

export default function App() {
  const s = useStore()
  const pendingCopy = s.copy.reduce((n, e) => n + e.variants.filter((v) => v.status === 'pending').length, 0)

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="demobar">
        <span className="demobar__label" id="view-label">
          View by:
        </span>
        <nav className="seg" aria-labelledby="view-label">
          <button className={s.view === 'store' ? 'is-active' : ''} onClick={() => s.go({ view: 'store' })}>
            Storefront
          </button>
          <button className={s.view === 'admin' ? 'is-active' : ''} onClick={() => s.go({ view: 'admin' })}>
            Admin
          </button>
          <button className={s.view === 'system' ? 'is-active' : ''} onClick={() => s.go({ view: 'system' })}>
            Design system
          </button>
        </nav>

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

      <main id="main">
        {s.view === 'store' ? (
          <Storefront />
        ) : s.view === 'system' ? (
          <DesignSystem />
        ) : (
          <div className="admin">
            <nav className="admin__nav" aria-label="Admin">
              <span className="admin__nav-title">Banner engine</span>
              {tabs.map((t) => (
                <button key={t.id} className={s.tab === t.id ? 'is-active' : ''} aria-current={s.tab === t.id ? 'page' : undefined} onClick={() => s.go({ view: 'admin', tab: t.id })}>
                  <NavIcon id={t.id} />
                  {t.label}
                  {t.id === 'copy' && pendingCopy > 0 && <span className="pill pill--warn">{pendingCopy}</span>}
                </button>
              ))}
            </nav>
            {s.tab === 'overview' && <Overview />}
            {s.tab === 'cases' && <Cases />}
            {s.tab === 'copy' && <Copy />}
            {s.tab === 'preview' && <Preview />}
          </div>
        )}
      </main>
    </>
  )
}

/** Line icons for the admin navigation, drawn on a 24px grid with a 1.5px stroke. */
function NavIcon({ id }: { id: string }) {
  const d: Record<string, string> = {
    overview: 'M4 19V11M10 19V5M16 19v-6M22 19H2',
    cases: 'M4 6h16M4 12h10M4 18h6M18 15l3 3-3 3',
    copy: 'M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4',
    preview: 'M3 4h18v16H3zM3 10h18M9 10v10',
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d[id]} />
    </svg>
  )
}
