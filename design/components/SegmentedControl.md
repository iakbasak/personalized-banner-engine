# SegmentedControl

A row of mutually exclusive options in one track, for switching a view or a range.

- **On dark** (`seg`): `inverse-ghost` track, `radius-pill`; the selected option is a surface pill in ink, weight-semibold; the rest `on-inverse-muted`, on-inverse on hover.
- **On light** (`fseg`): `surface-muted` track with a `line` ring, `radius-sm`; options are `control-sm` tall, `text-sm`, weight-medium, ink-muted. The selected option lifts onto `surface` with `shadow-raised`.
- Mark the selected option with `aria-pressed="true"` (light) or `is-active` (dark).
- Use for 2–6 short options. A multi-select filter (Preview's Page filter) uses the same control with several pressed options and an *All* option first.
- Date range: presets only, in this order: Last 7 days, Last 28 days, This month, Last 90 days. The range and its comparison period are written out beside it.
