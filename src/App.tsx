import { lazy, Suspense } from 'react'
import { AppBar } from './components/AppBar'
import { SideNav } from './components/SideNav'
import { StatusPill } from './components/StatusPill'
import { useStore, type AdminTab } from './state/useStore'
import { Storefront } from './views/Storefront'
import { Cases } from './views/admin/Cases'
import { Copy } from './views/admin/Copy'
import { Overview } from './views/admin/Overview'
import { Preview } from './views/admin/Preview'

/** Loaded when someone opens it: the store shouldn't wait for the guidelines. */
const DesignSystem = lazy(() => import('./views/DesignSystem').then((m) => ({ default: m.DesignSystem })))

/** The admin's pages. Icons are drawn on a 24px grid with a 1.5px stroke. */
const tabs: { id: AdminTab; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: 'M4 19V11M10 19V5M16 19v-6M22 19H2' },
  { id: 'cases', label: 'Cases', icon: 'M4 6h16M4 12h10M4 18h6M18 15l3 3-3 3' },
  { id: 'copy', label: 'Copy', icon: 'M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4' },
  { id: 'preview', label: 'Preview', icon: 'M3 4h18v16H3zM3 10h18M9 10v10' },
]

export default function App() {
  const s = useStore()
  const pendingCopy = s.copy.reduce((n, e) => n + e.variants.filter((v) => v.status === 'pending').length, 0)

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <AppBar />

      <main id="main">
        {s.view === 'store' ? (
          <Storefront />
        ) : s.view === 'system' ? (
          <Suspense>
            <DesignSystem />
          </Suspense>
        ) : (
          <div className="admin">
            <SideNav
              title="Banner engine"
              label="Admin"
              items={tabs.map((t) => ({ ...t, status: t.id === 'copy' && pendingCopy > 0 && <StatusPill status="warning">{pendingCopy}</StatusPill> }))}
              current={s.tab}
              onSelect={(tab) => s.go({ view: 'admin', tab: tab as AdminTab })}
            />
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
