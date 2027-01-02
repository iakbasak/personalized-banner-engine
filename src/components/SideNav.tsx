import type { ReactNode } from 'react'

export interface SideNavItem {
  id: string
  label: string
  /** An icon's path, drawn on a 24px grid with a 1.5px stroke. */
  icon?: string
  /** The address of the page, when it has one. The item is then a link, which also opens in a new tab. */
  href?: string
  /** A StatusPill that counts what waits there. */
  status?: ReactNode
}

interface SideNavProps {
  title: string
  label: string
  items: SideNavItem[]
  /** The current page. Leave it out when the items scroll within one page. */
  current?: string
  onSelect: (id: string) => void
}

/** The admin's left navigation. Guideline: design/components/SideNav.md. */
export function SideNav({ title, label, items, current, onSelect }: SideNavProps) {
  return (
    <nav className="admin__nav" aria-label={label}>
      <span className="admin__nav-title">{title}</span>
      {items.map((i) => {
        const look = { className: i.id === current ? 'is-active' : '', 'aria-current': i.id === current ? ('page' as const) : undefined, onClick: () => onSelect(i.id) }
        const inside = (
          <>
            {i.icon && (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={i.icon} />
              </svg>
            )}
            {i.label}
            {i.status}
          </>
        )
        return i.href ? (
          <a key={i.id} href={i.href} {...look}>
            {inside}
          </a>
        ) : (
          <button key={i.id} {...look}>
            {inside}
          </button>
        )
      })}
    </nav>
  )
}
