# CaseList

The master list beside an editor (Cases, Copy): ordered, with the current item raised.

- Items are `control-lg` tall, `radius-sm`, `text-ui`; a tabular priority in ink-muted on the left, an optional second line in `text-xs` ink-muted, and a StatusPill on the right (*Off*, a review count).
- Hover: `surface-muted`. Current: lifts onto `surface` with `shadow-raised` and weight-medium, with `aria-current`.
- `list-width` wide and sticky under the app bar; it stacks above the editor under 820px.
- The editor beside it is a `surface` card (`radius-md`, `shadow-raised`, `space-6` padding) with a head (title `text-2xl`, weight-semibold), FormFields and a **ReachList**: one row per demo shopper, the ones the case wins for on `system-soft`.
