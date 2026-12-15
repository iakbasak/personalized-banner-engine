# DataTable

Rows of things compared on the same columns, sortable where a column is a measure.

- `text-ui`/`leading-ui`; cells `space-3` × `space-2-5` with a `line` rule under each row, none under the last. Head `text-sm` ink-muted, weight-medium.
- **Sorting:** sortable heads are buttons with an ↓/↑ mark and `aria-sort`. Default order is the one people think in (priority for cases).
- **Row head:** the name as a `table__link` (ink, system on hover) that opens its editor, a `table__sub` line under it, and a StatusPill when it is off.
- **Numbers:** right-aligned, tabular figures. Money as `$5,934` (or `$23.0k` from $10,000).
- **ComparisonBars:** personalised (`chart-primary`, on-system label) over holdout (`chart-reference-fill`, ink label), `radius-xs`, `leading-sm` tall, scaled to the largest value in the table; a legend under the table.
- **Not enough data:** below 3,000 impressions in the range, show a `Too early` warning pill instead of a percentage nobody should act on.
- Switched-off rows are ink-muted; a fallback row ends the table.
