import type { ReactNode } from 'react'

export interface CaseListItem {
  id: string
  name: string
  /** A second line, in muted text. */
  sub?: string
  /** A small number in front, such as a priority. */
  lead?: ReactNode
  /** A StatusPill or StatusDot, only for what differs from the rest. */
  status?: ReactNode
}

interface CaseListProps {
  /** The page's h1. */
  title: string
  /** One sentence under it: what the order means, or what these things are. */
  intro: string
  /** For screen readers: "Cases by priority". */
  label: string
  items: CaseListItem[]
  selected: string
  onSelect: (id: string) => void
  /** SearchField and filters, for a long list. It then scrolls inside its own column. */
  filters?: ReactNode
  /** A live count, under the filters: "9 of 58 copy sets". */
  count?: string
  /** What to say when nothing matches. */
  empty?: string
}

/** The master list beside an editor. Guideline: design/components/CaseList.md. */
export function CaseList({ title, intro, label, items, selected, onSelect, filters, count, empty }: CaseListProps) {
  return (
    <nav className={filters ? 'case-list case-list--scroll' : 'case-list'} aria-label={label}>
      <h1>{title}</h1>
      <p className="muted">{intro}</p>
      {filters}
      {count !== undefined && (
        <p className="case-list__count" aria-live="polite">
          {count}
        </p>
      )}
      <ul>
        {!items.length && empty && <li className="case-list__empty">{empty}</li>}
        {items.map((i) => (
          <li key={i.id}>
            <button className={i.id === selected ? 'is-active' : ''} aria-current={i.id === selected} onClick={() => onSelect(i.id)}>
              {i.lead !== undefined && <span className="case-list__prio">{i.lead}</span>}
              <span className="case-list__name">
                {i.sub === undefined ? (
                  i.name
                ) : (
                  <>
                    <span className="cell-clip">{i.name}</span>
                    <small className="cell-clip">{i.sub}</small>
                  </>
                )}
              </span>
              {i.status}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}

interface EditorProps {
  title: string
  /** One sentence on what this thing is or does. */
  intro?: ReactNode
  /** On the right of the title: the Switch or the StatusPill. Both fit side by side when a thing is switched on and off and also has a state. An ActionMenu for the whole item comes last. */
  status?: ReactNode
  /** Buttons for the whole item, in a row at the bottom: one main action, quiet ones after it. */
  actions?: ReactNode
  children: ReactNode
}

/** The card on the right of a CaseList that edits the chosen item. */
export function Editor({ title, intro, status, actions, children }: EditorProps) {
  return (
    <section className="editor" aria-label={`Edit ${title}`}>
      <header className="editor__head">
        <div>
          <h2>{title}</h2>
          {intro && <p className="muted">{intro}</p>}
        </div>
        {status && <div className="editor__status">{status}</div>}
      </header>
      {children}
      {actions && <div className="editor__actions">{actions}</div>}
    </section>
  )
}

/** The page: a CaseList on the left, everything about the chosen item on the right. */
export function ListAndEditor({ list, wide, children }: { list: ReactNode; /** For a list with two-line items. */ wide?: boolean; children: ReactNode }) {
  return (
    <div className={`admin-page admin-page--wide admin-split${wide ? ' admin-split--wide' : ''}`}>
      {list}
      <div className="admin-split__main">{children}</div>
    </div>
  )
}
