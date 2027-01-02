import type { ReactNode } from 'react'
import { Tooltip } from './Tooltip'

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
  const button = (
    <button className="th-sort" onClick={() => onSort({ key: k, desc: on ? !sort.desc : true })}>
      {children}
      <span aria-hidden="true">{on ? (sort.desc ? '↓' : '↑') : ''}</span>
    </button>
  )
  return (
    <th scope="col" role="columnheader" className={className} aria-sort={on ? (sort.desc ? 'descending' : 'ascending') : 'none'}>
      {title ? <Tooltip text={title}>{button}</Tooltip> : button}
    </th>
  )
}
