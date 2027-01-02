import type { ReactNode } from 'react'

const icons = {
  click: 'M9 9l10.5 4.2-4.4 1.9-1.9 4.4L9 9zM4.5 4.5l2 2M9.5 2.5v2.5M2.5 9.5H5',
  uplift: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  views: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z',
  revenue: 'M5 7h14l-1 12H6L5 7zM9 7a3 3 0 0 1 6 0',
}

/** One number that answers one question. Guideline: design/components/StatCard.md. */
interface StatCardProps {
  label: string
  value: string
  /** One line of context: what the number is compared with or counts. */
  note: ReactNode
  /** Click-through, uplift, impressions or revenue. Leave out when none fits. */
  icon?: keyof typeof icons
  /** Change against the previous period. `points` for rates, percent for counts and money. */
  change?: { now: number; before: number; points?: boolean }
}

export function StatCard({ label, value, note, icon, change }: StatCardProps) {
  return (
    <div className="kpi">
      {icon ? (
        <span className="kpi__head">
          <span className="kpi__label">{label}</span>
          <span className="kpi__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d={icons[icon]} />
            </svg>
          </span>
        </span>
      ) : (
        <span className="kpi__label">{label}</span>
      )}
      <span className="kpi__value">{value}</span>
      <span className="kpi__sub">{note}</span>
      {change && <Delta {...change} />}
    </div>
  )
}

/** An arrow always comes with the colour. Under 0.05 it says No change. */
function Delta({ now, before, points = false }: { now: number; before: number; points?: boolean }) {
  const d = points ? now - before : before ? ((now - before) / before) * 100 : 0
  const flat = !isFinite(d) || Math.abs(d) < 0.05
  const up = d > 0
  return (
    <span className={flat ? 'delta' : `delta ${up ? 'is-up' : 'is-down'}`}>
      <span className="delta__chip">
        {flat ? (
          'No change'
        ) : (
          <>
            <span aria-hidden="true">{up ? '▲' : '▼'}</span>
            {Math.abs(d).toFixed(1)}
            {points ? ' pts' : '%'}
          </>
        )}
      </span>
      <span className="delta__vs">vs previous period</span>
    </span>
  )
}
