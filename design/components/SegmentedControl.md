# SegmentedControl

A row of mutually exclusive options in one track, for switching a view or a range.

**Also called:** toggle group, tabs, button group, radio group
**Belongs to:** admin and app bar

## Use it when

- Exactly one of two to six short options is on, and the change shows at once.

## Use something else

| When you need | Use |
|---|---|
| Any number of options | ChoiceChips |
| More than six options, or long labels | the select in FormField |
| One setting that is on or off | the switch in FormField |
| Doing something | Button |
| Product lists on Home | SectionTabs |

## In code

```tsx
<SegmentedControl label="Date range" options={ranges} value={range} onChange={setRange} />
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
SegmentedControl
  label: string // What is being chosen, for screen readers: "Date range".
  options: readonly { id: T; label: string; count?: number }[]
  value: T
  onChange: (id: T) => void
  ground?: 'light' | 'dark' // `dark` only on the app bar.
```
<!-- /Props -->

## How it looks and behaves

- **On dark** (`seg`): `inverse-ghost` track, `radius-pill`; the selected option is a surface pill in ink, weight-semibold; the rest `on-inverse-muted`, on-inverse on hover.
- **On light** (`fseg`): `surface-muted` track with a `line` ring, `radius-sm`; options are `control-sm` tall, `text-sm`, weight-medium, ink-muted. The selected option lifts onto `surface` with `shadow-raised`.
- Mark the selected option with `aria-pressed="true"` (light) or `is-active` (dark).
- One component everywhere: each option is as wide as its label (never stretched to fill a column), and the selected one hugs its label. A count may follow the label (`fseg__count`, ink-muted, regular, tabular): *All 58*.
- Under 820px it stays on one line and scrolls sideways instead of wrapping.
- Use for 2–6 short options where exactly one is on: a view, a range, a page to preview. When several can be on at once, use ChoiceChips instead; a segmented track reads as tabs.
- Date range: presets only, in this order: Last 7 days, Last 28 days, This month, Last 90 days. The range and its comparison period are written out beside it.
- **Keyboard:** Tab reaches each option, Enter or Space picks it.

## Do and don't

### Do

- Use it for two to six short options where exactly one is on.
- Make each option as wide as its label.
- Write the dates out beside a date range.

### Don't

- Use it when several options can be on. That is ChoiceChips.
- Use it to do something. That is a Button.
- Stretch it to fill a column, or wrap it onto two lines.
