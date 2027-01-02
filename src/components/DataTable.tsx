import type { ReactNode } from 'react'
import { EmptyState } from './EmptyState'
import { Tooltip } from './Tooltip'
import { SortTh, type SortState } from './SortTh'

export type { SortState } from './SortTh'

export interface Column<Row> {
  /** Also the key it sorts by. */
  key: string
  /** The column head. On a phone it becomes the label in front of each value. */
  label: string
  cell: (row: Row) => ReactNode
  /** Right-aligned with tabular figures: numbers, money, dates. */
  numeric?: boolean
  sortable?: boolean
  /** Explains the head, in a Tooltip. */
  title?: string
  /** A share of the width, such as 36%. When one column has it, the table keeps its widths and long text clips. */
  width?: string
}

interface DataTableProps<Row, K extends string> {
  /** For screen readers, when the Panel's title does not say it. */
  label?: string
  /** The first column names the row. */
  columns: Column<Row>[]
  /** Already sorted and filtered. */
  rows: Row[]
  rowKey: (row: Row) => string
  sort?: SortState<K>
  onSort?: (next: SortState<K>) => void
  /** Makes the whole row selectable. Pair it with a PreviewPane. A row that is selectable holds no other controls. */
  selected?: string
  onSelect?: (key: string) => void
  /** A row that is switched off, in muted text. */
  isOff?: (row: Row) => boolean
  /** A last row outside the sorting, such as a fallback or a total. One cell per column. */
  footer?: ReactNode[]
  /** What to say when there are no rows: why, and what to change. */
  empty?: ReactNode
  /** Half the row height, for a table under a chart. */
  compact?: boolean
}

/**
 * Rows of things compared on the same columns. Under 700px every row stands on its own, with the column
 * names as labels, so nothing scrolls sideways. Guideline: design/components/DataTable.md.
 */
export function DataTable<Row, K extends string = string>({ label, columns, rows, rowKey, sort, onSort, selected, onSelect, isOff, footer, empty, compact }: DataTableProps<Row, K>) {
  if (!rows.length && empty) return <EmptyState>{empty}</EmptyState>
  const fixed = columns.some((c) => c.width)
  const cls = ['table', compact && 'table--compact', onSelect && 'table--select', fixed && 'table--fixed'].filter(Boolean).join(' ')
  // The roles repeat what the elements mean, because display: grid on a phone would take that meaning away.
  const line = (cells: ReactNode[]) =>
    columns.map((c, i) =>
      i === 0 ? (
        <th key={c.key} scope="row" role="rowheader">
          {cells[i]}
        </th>
      ) : (
        <td key={c.key} role="cell" className={c.numeric ? 'num' : undefined} data-label={c.label}>
          <div className="table__value">{cells[i]}</div>
        </td>
      ),
    )

  return (
    <table className={cls} role="table" aria-label={label}>
      {fixed && (
        <colgroup>
          {columns.map((c) => (
            <col key={c.key} style={{ width: c.width }} />
          ))}
        </colgroup>
      )}
      <thead role="rowgroup">
        <tr role="row">
          {columns.map((c) =>
            c.sortable && sort && onSort ? (
              <SortTh key={c.key} k={c.key as K} sort={sort} onSort={onSort} className={c.numeric ? 'num' : undefined} title={c.title}>
                {c.label}
              </SortTh>
            ) : (
              <th key={c.key} scope="col" role="columnheader" className={c.numeric ? 'num' : undefined}>
                {c.title ? (
                  <Tooltip text={c.title}>
                    <span tabIndex={0}>{c.label}</span>
                  </Tooltip>
                ) : (
                  c.label
                )}
              </th>
            ),
          )}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((row) => {
          const key = rowKey(row)
          const open = () => onSelect?.(key)
          return (
            <tr
              key={key}
              role="row"
              className={isOff?.(row) ? 'is-off' : undefined}
              {...(onSelect && {
                'aria-selected': key === selected,
                tabIndex: 0,
                onClick: open,
                onKeyDown: (e: React.KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open()),
              })}
            >
              {line(columns.map((c) => c.cell(row)))}
            </tr>
          )
        })}
        {footer && (
          <tr role="row" className="is-fallback">
            {line(footer)}
          </tr>
        )}
      </tbody>
    </table>
  )
}

/** A value with a second, muted line under it. `clip` keeps each to one line, with the full text in the browser’s own tip. */
export function TwoLines({ children, sub, clip }: { children: ReactNode; sub?: ReactNode; /** One line each, with the full text in the browser’s own tip. */ clip?: boolean }) {
  const tip = (x: ReactNode) => (clip && typeof x === 'string' ? x : undefined)
  return (
    <>
      <span className={clip ? 'cell-clip' : undefined} title={tip(children)}>
        {children}
      </span>
      {sub !== undefined && (
        <span className={clip ? 'table__sub cell-clip' : 'table__sub'} title={tip(sub)}>
          {sub}
        </span>
      )}
    </>
  )
}

/** A cell that has no value. */
export const NoValue = () => <span className="table__muted">–</span>

/** Opens the row's thing on its own page. For the first column only. */
export function RowLink({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button className="table__link" onClick={onClick}>
      {children}
    </button>
  )
}
