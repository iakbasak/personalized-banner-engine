import { useStore, type AdminTab } from './state/store'
import { Storefront } from './views/Storefront'
import { Cases } from './views/admin/Cases'
import { Copy } from './views/admin/Copy'
import { Overview } from './views/admin/Overview'
import { Preview } from './views/admin/Preview'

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
        <div className="demobar__brand">
          <strong>Banner engine</strong>
          <span>Mavera is a fictional brand</span>
        </div>

        <nav className="seg" aria-label="View">
          <button className={s.view === 'store' ? 'is-active' : ''} onClick={() => s.go({ view: 'store' })}>
            Storefront
          </button>
          <button className={s.view === 'admin' ? 'is-active' : ''} onClick={() => s.go({ view: 'admin' })}>
            Admin
          </button>
        </nav>

        {s.view === 'store' && (
          <nav className="shoppers" aria-label="Shopping as">
            <span className="shoppers__label">Shopping as</span>
            {s.shoppers.map((p) => (
              <button key={p.id} title={p.summary} className={p.id === s.shopperId ? 'is-active' : ''} aria-current={p.id === s.shopperId} onClick={() => s.go({ shopperId: p.id })}>
                {p.name}
                {!p.consent && <span className="shoppers__flag" aria-label="personalisation off" />}
              </button>
            ))}
          </nav>
        )}

        <div className="demobar__tools">
          <div className="seg seg--small" role="group" aria-label="Banner language">
            {(['tr', 'en'] as const).map((l) => (
              <button key={l} className={s.lang === l ? 'is-active' : ''} aria-pressed={s.lang === l} onClick={() => s.setLang(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          {s.view === 'store' && (
            <label className="toggle">
              <input type="checkbox" checked={s.showTrace} onChange={(e) => s.setShowTrace(e.target.checked)} />
              Decision trace
            </label>
          )}
          {s.isDirty && (
            <button className="btn btn--quiet btn--small" onClick={s.resetAll}>
              Reset demo
            </button>
          )}
        </div>
      </header>

      <main id="main">
        {s.view === 'store' ? (
          <Storefront />
        ) : (
          <div className="admin">
            <nav className="admin__nav" aria-label="Admin">
              {tabs.map((t) => (
                <button key={t.id} className={s.tab === t.id ? 'is-active' : ''} aria-current={s.tab === t.id ? 'page' : undefined} onClick={() => s.go({ view: 'admin', tab: t.id })}>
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
