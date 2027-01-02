# TrendChart

Two lines on one axis: the personalised banner's daily click-through and the holdout's, so the gap is the story.

**Also called:** line chart, time series
**Belongs to:** admin

## Use it when

- The question is how a rate moves day by day against its reference.

## Use something else

| When you need | Use |
|---|---|
| One number for the whole period | StatCard |
| Comparing cases with each other | DataTable with its ComparisonBars |
| More than two series | ask first: the chart is built for two |

## In code

```tsx
<Panel title="Click-through per day">
  <TrendChart data={days} />
</Panel>
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
TrendChart
  data: TrendPoint[]

TrendPoint
  date: Date
  ctr: number
  holdoutCtr: number
```
<!-- /Props -->

## How it looks and behaves

- Personalised in `chart-primary` (system), `stroke-bold`; holdout in `chart-reference`, dashed. Both are named at their right ends, so there is no legend.
- Gridlines `chart-grid` at five even steps from 0%; ticks `text-xs` ink-muted, tabular.
- **Hover and keyboard:** a `chart-grid` crosshair snaps to the nearest day; one tooltip (`surface`, `shadow-popover`, `radius-sm`) lists both values, value first. Arrow keys move day by day when the chart has focus.
- Never a second y-axis. Under the chart, *Show daily numbers* opens the same data as a table.
- Sits in a Panel. Date-range presets above the page change it with everything else.

## Do and don't

### Do

- Show one rate against its reference.
- Name both lines at their right ends.
- Offer the same numbers as a table under it.

### Don't

- Add a second y-axis.
- Add a third series. The chart is built for two.
- Use it to compare cases. That is a DataTable.
