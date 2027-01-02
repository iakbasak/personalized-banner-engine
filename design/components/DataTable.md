# DataTable

Rows of things compared on the same columns, sortable where a column is a measure.

**Also called:** table, grid, report
**Belongs to:** admin

## Use it when

- People compare rows on the same columns, or look for the highest and the lowest.

## Use something else

| When you need | Use |
|---|---|
| Working through things one at a time | CaseList |
| Change over time | TrendChart |
| Saying why there are no rows | its own `empty`, which is an EmptyState |
| Three or four headline numbers | StatCard |
| Every shopper on every page | PreviewTable |

## In code

```tsx
<DataTable
  rows={sortRows(rows, sort, (r, key) => r[key])}
  rowKey={(r) => r.id}
  sort={sort}
  onSort={setSort}
  empty="No case matches. Clear the search to see all of them."
  columns={[
    { key: 'name', label: 'Case', sortable: true, cell: (r) => <TwoLines sub={`Priority ${r.priority}`}><RowLink onClick={() => open(r.id)}>{r.name}</RowLink></TwoLines> },
    { key: 'views', label: 'Impressions', sortable: true, numeric: true, cell: (r) => r.views.toLocaleString('en-US') },
    { key: 'on', label: 'Running', cell: (r) => <Switch label={r.name} checked={r.on} onChange={(on) => save(r.id, { on })} /> },
  ]}
/>
```

`sortRows` comes from `src/components/sortRows.ts`. `onSelect` with `selected` makes whole rows selectable; `footer` adds a last row outside the sorting; `isOff` mutes a row; `compact` halves its height. `NoValue` fills a cell that has none.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
DataTable
  label?: string // For screen readers, when the Panel's title does not say it.
  columns: Column<Row>[] // The first column names the row.
  rows: Row[] // Already sorted and filtered.
  rowKey: (row: Row) => string
  sort?: SortState<K>
  onSort?: (next: SortState<K>) => void
  selected?: string // Makes the whole row selectable. Pair it with a PreviewPane. A row that is selectable holds no other controls.
  onSelect?: (key: string) => void
  isOff?: (row: Row) => boolean // A row that is switched off, in muted text.
  footer?: ReactNode[] // A last row outside the sorting, such as a fallback or a total. One cell per column.
  empty?: ReactNode // What to say when there are no rows: why, and what to change.
  compact?: boolean // Half the row height, for a table under a chart.

Column
  key: string // Also the key it sorts by.
  label: string // The column head. On a phone it becomes the label in front of each value.
  cell: (row: Row) => ReactNode
  numeric?: boolean // Right-aligned with tabular figures: numbers, money, dates.
  sortable?: boolean
  title?: string // Explains the head, in a Tooltip.
  width?: string // A share of the width, such as 36%. When one column has it, the table keeps its widths and long text clips.

SortTh
  k: K
  sort: SortState<K>
  onSort: (next: SortState<K>) => void
  className?: string
  title?: string
  children: ReactNode

SortState
  key: K
  desc: boolean

TwoLines
  children: ReactNode
  sub?: ReactNode
  clip?: boolean // One line each, with the full text in the browser’s own tip.

NoValue

RowLink
  children: ReactNode
  onClick: () => void

ComparisonBars
  rate: number // Percent.
  clicks: number
  views: number
  name: string // What is compared, for screen readers and the tooltip.
  reference: Rate // What it is compared with: the holdout, or a control.
  labels?: [subject: string, reference: string]
  max: number // The largest rate in the table, so that every row shares one scale.
  minViews: number // Under this many views the difference is called too early.
```
<!-- /Props -->

## How it looks and behaves

- `text-ui`/`leading-ui`; cells `space-3` × `space-2-5` with a `line` rule under each row, none under the last. Head `text-sm` ink-muted, weight-medium.
- **Sorting:** sortable heads are buttons with an ↓/↑ mark and `aria-sort`. A head with a `title` explains itself in a Tooltip. Default order is the one people think in (priority for cases, shoppers who get it first in a reach table).
- **Filter:** a small SegmentedControl in the panel head (`panel__head--tools`), with a count beside it ("1 of 7 shoppers").
- **Row head:** the name, a `table__sub` line under it, and a StatusPill when it matters. In the case table the name is a `table__link` that opens its editor.
- **Two-line cells:** a value and a `table__sub` line (product and shade; date and what happened). In a fixed-width table (`table--fixed`, column widths set with `col`) long text clips to one line with `cell-clip` and keeps the full text in the browser's own tip. Empty cells show an en dash in ink-muted.
- **Selectable rows** (`table--select`): the whole row is the target, `surface-subtle` on hover, `system-tint` when selected (`aria-selected`), focusable with Enter. Pair with a PreviewPane.
- **Controls in a row:** a Switch or a small quiet Button may stand in a cell. A table whose rows are selectable holds no other controls.
- **On a phone** (under 700px) every row stands on its own: the name on top, then each value with its column name in front (`data-label`). The sortable heads become one row above. A cell with `NoValue` drops out. Nothing scrolls sideways.
- **On a tablet** a table wider than its panel scrolls inside the panel; the page never does.
- **Nothing to show:** `empty` says why and what to change. See EmptyState.
- **Numbers and dates:** right-aligned, tabular figures. Money as `$5,934` (or `$23.0k` from $10,000); dates as `Dec 14`.
- **ComparisonBars:** personalised (`chart-primary`, on-system label) over holdout (`chart-reference-fill`, ink label), `radius-xs`, `leading-sm` tall, scaled to the largest value in the table; a legend under the table.
- **BarTip:** hovering or focusing a pair of bars (`tabindex=0`, labelled with the case and both rates) opens a tooltip above them: `surface`, `shadow-popover`, `radius-sm`, `space-3` padding, `text-xs`. The case name (`text-sm`, weight-semibold); one row per bar with its `swatch` key, rate and the clicks and views behind it; and a footer that sums it up: *3.3× the holdout's click-through* (multiple in `positive`), or *Too early to call* under 3,000 views. Fades in over `duration-fast`; never blocks the pointer.
- **Not enough data:** below 3,000 impressions in the range, show a `Too early` warning pill instead of a percentage nobody should act on.
- Switched-off rows are ink-muted; a fallback row ends the table.

## Do and don't

### Do

- Start in the order people think in, such as priority.
- Align numbers and dates right, with tabular figures.
- Say why a table is empty, and what to change.

### Don't

- Put controls in a table whose rows are selectable.
- Show an uplift under 3,000 impressions. Write *Too early*.
- Leave an empty cell blank. Use `NoValue`.
