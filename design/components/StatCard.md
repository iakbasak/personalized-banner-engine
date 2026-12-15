# StatCard

One number that answers one question, with its context and its change against the previous period.

- `surface`, `radius-md`, `shadow-raised` on `surface-canvas`; four in a row (two under 1100px), `space-3` apart.
- Label `text-sm` ink-muted; value `text-4xl`/`leading-4xl`, weight-semibold, tracking-tighter, tabular figures (`type-ui-metric`); one line of context in `text-xs`.
- **Delta** at the bottom: ▲ in `positive` or ▼ in `negative` with the size of the change and "vs previous period" in ink-muted. Rates change in points (pts), counts and money in percent. An arrow always comes with the colour, so it never relies on colour alone. Below 0.05 it says *No change*.
- Lead with the rate that proves the feature works (click-through against the holdout), then volume, then money.
