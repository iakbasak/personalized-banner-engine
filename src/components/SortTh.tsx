import type { ReactNode } from 'react'

export interface SortState<K extends string> {
  key: K
  desc: boolean
}

/**
 * A sortable column head (DataTable): a button with the direction mark and aria-sort.
 * Clicking the current column flips the order; another column starts descending.
 */
export function SortTh<K extends string>({
  k,
  sort,
  onSort,
  className,
  title,
  children,
}: {
  k: K
  sort: SortState<K>
  onSort: (next: SortState<K>) => void
  className?: string
  title?: string
  children: ReactNode
}) {
  const on = sort.key === k
  return (
    <th scope="col" role="columnheader" className={className} title={title} aria-sort={on ? (sort.desc ? 'descending' : 'ascending') : 'none'}>
      <button className="th-sort" onClick={() => onSort({ key: k, desc: on ? !sort.desc : true })}>
        {children}
        <span aria-hidden="true">{on ? (sort.desc ? '↓' : '↑') : ''}</span>
      </button>
    </th>
  )
}
