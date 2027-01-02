# StatCard

One number that answers one question, with its context and its change against the previous period.

**Also called:** KPI, metric tile, scorecard
**Belongs to:** admin

## Use it when

- One number answers one of the page's main questions and has something to be compared with.

## Use something else

| When you need | Use |
|---|---|
| Change day by day | TrendChart |
| The same number for several things | DataTable |
| A count of things waiting | StatusPill, or AttentionCallout if it blocks something |

## In code

```tsx
<StatCard label="Click-through" icon="click" value="4.9%" note="Holdout 2.0%" change={{ now: 4.9, before: 4.7, points: true }} />
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
StatCard
  label: string
  value: string
  note: ReactNode // One line of context: what the number is compared with or counts.
  icon?: keyof typeof icons // Click-through, uplift, impressions or revenue. Leave out when none fits.
  change?: { now: number; before: number; points?: boolean } // Change against the previous period. `points` for rates, percent for counts and money.
```
<!-- /Props -->

## How it looks and behaves

- `surface`, `radius-md`, `shadow-raised` on `surface-canvas`; four in a row (two under 1100px), `space-3` apart.
- **Head:** label `text-sm` ink-muted on the left; on the right a `control-sm` icon tile (`radius-sm`, `system-tint` with a `system-soft` hairline, the icon `icon-sm` in `system`): a pointer for click-through, a rising line for uplift, an eye for impressions, a bag for revenue. Every card gets the same quiet tile; colour belongs to the delta, not the icon.
- Value `text-4xl`/`leading-4xl`, weight-semibold, tracking-tighter, tabular figures (`type-ui-metric`); one line of context in `text-xs`.
- **Delta** at the bottom: the change in a small pill (`delta__chip`, `radius-pill`): ▲ on `positive-soft`/`positive`, ▼ on `negative-soft`/`negative`, *No change* on `surface-muted`/ink-2; then "vs previous period" in ink-muted. Rates change in points (pts), counts and money in percent. An arrow always comes with the colour, so it never relies on colour alone. Below 0.05 it says *No change*.
- Lead with the rate that proves the feature works (click-through against the holdout), then volume, then money.

## Do and don't

### Do

- Say in the note what the number is compared with.
- Lead with the rate that proves the feature works, then volume, then money.

### Don't

- Show a number that has nothing to be compared with.
- Show a change by colour alone. The arrow stays.
- Colour the icon to say good or bad. That is for the change.
