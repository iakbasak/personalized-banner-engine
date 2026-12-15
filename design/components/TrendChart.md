# TrendChart

Two lines on one axis: the personalised banner's daily click-through and the holdout's, so the gap is the story.

- Personalised in `chart-primary` (system), `stroke-bold`; holdout in `chart-reference`, dashed. Both are named at their right ends, so there is no legend.
- Gridlines `chart-grid` at five even steps from 0%; ticks `text-xs` ink-muted, tabular.
- **Hover and keyboard:** a `chart-grid` crosshair snaps to the nearest day; one tooltip (`surface`, `shadow-popover`, `radius-sm`) lists both values, value first. Arrow keys move day by day when the chart has focus.
- Never a second y-axis. Under the chart, *Show daily numbers* opens the same data as a table.
- Sits in a Panel. Date-range presets above the page change it with everything else.
