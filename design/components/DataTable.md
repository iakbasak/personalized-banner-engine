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

## How it looks and behaves

- `text-ui`/`leading-ui`; cells `space-3` × `space-2-5` with a `line` rule under each row, none under the last. Head `text-sm` ink-muted, weight-medium.
- **Sorting:** sortable heads are buttons with an ↓/↑ mark and `aria-sort`. Default order is the one people think in (priority for cases, shoppers who get it first in a reach table).
- **Filter:** a small SegmentedControl in the panel head (`panel__head--tools`), with a count beside it ("1 of 7 shoppers").
- **Row head:** the name, a `table__sub` line under it, and a StatusPill when it matters. In the case table the name is a `table__link` that opens its editor.
- **Two-line cells:** a value and a `table__sub` line (product and shade; date and what happened). In a fixed-width table (`table--fixed`, column widths set with `col`) long text clips to one line with `cell-clip` and keeps the full text in a tooltip. Empty cells show an en dash in ink-muted.
- **Selectable rows** (`table--select`): the whole row is the target, `surface-subtle` on hover, `system-tint` when selected (`aria-selected`), focusable with Enter. Pair with a PreviewPane.
- **Controls in a row:** a Switch or a small quiet Button may stand in a cell. A table whose rows are selectable holds no other controls.
- **On a phone** (under 700px) every row stands on its own: the name on top, then each value with its column name in front (`data-label`). The sortable heads become one row above. A cell with `NoValue` drops out. Nothing scrolls sideways.
- **Nothing to show:** `empty` says why and what to change. See the recipe *When there is no answer yet*.
- **Numbers and dates:** right-aligned, tabular figures. Money as `$5,934` (or `$23.0k` from $10,000); dates as `Dec 14`.
- **ComparisonBars:** personalised (`chart-primary`, on-system label) over holdout (`chart-reference-fill`, ink label), `radius-xs`, `leading-sm` tall, scaled to the largest value in the table; a legend under the table.
- **BarTip:** hovering or focusing a pair of bars (`tabindex=0`, labelled with the case and both rates) opens a tooltip above them: `surface`, `shadow-popover`, `radius-sm`, `space-3` padding, `text-xs`. The case name (`text-sm`, weight-semibold); one row per bar with its `swatch` key, rate and the clicks and views behind it; and a footer that sums it up: *3.3× the holdout's click-through* (multiple in `positive`), or *Too early to call* under 3,000 views. Fades in over `duration-fast`; never blocks the pointer.
- **Not enough data:** below 3,000 impressions in the range, show a `Too early` warning pill instead of a percentage nobody should act on.
- Switched-off rows are ink-muted; a fallback row ends the table.
