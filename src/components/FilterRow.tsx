import type { ReactNode } from 'react'

interface FilterRowProps {
  /** SegmentedControl, ChoiceChips, SearchField or Checkbox. Wrap one that needs a visible name in a Filter. */
  children: ReactNode
  /** On the right: a live count ("9 of 58 products") or the dates a range covers. */
  count?: ReactNode
}

/** One row of filters under the PageHeader. It scopes everything below it. Guideline: design/components/PageHeader.md. */
export function FilterRow({ children, count }: FilterRowProps) {
  return (
    <div className="filter-row" role="group" aria-label="Filters">
      {children}
      {count !== undefined && (
        <span className="filter-row__count" aria-live="polite">
          {count}
        </span>
      )}
    </div>
  )
}

/** A filter with its name in front: Page, Banner. */
export function Filter({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="filter-row__group">
      <span className="filter-row__label">{label}</span>
      {children}
    </div>
  )
}
