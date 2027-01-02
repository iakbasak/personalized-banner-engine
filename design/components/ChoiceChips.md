# ChoiceChips

A row of checkable chips for choosing any number of options: the pages a case shows on, the pages a table shows.

**Also called:** multi-select chips, filter chips, checkbox group
**Belongs to:** admin

## Use it when

- Any number of a few short options can be on at once: pages, categories.

## Use something else

| When you need | Use |
|---|---|
| Exactly one option | SegmentedControl |
| One setting that is on or off | the switch in FormField |
| A word that only describes | StatusPill |
| Filters on a store category page | FilterBar |

## In code

```tsx
<ChoiceChips label="Show on" options={pages} value={chosen} onChange={setChosen} />
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
ChoiceChips
  options: { id: T; label: string }[]
  value: T[]
  onChange: (next: T[]) => void
  label: string
  allLabel?: string // Optional first chip that clears the selection ("All").
```
<!-- /Props -->

## How it looks and behaves

- Each chip is a real checkbox inside a label, so it is announced and toggled as one; Space toggles it, the focus ring sits on the chip.
- **Off:** `surface` with a `line-strong` ring, `ink-2` text. **Hover:** `ink-muted` ring, ink text. **On:** `system-soft` fill, `system-line` ring, `system` text and a 16px check mark, so the state never relies on colour alone.
- `control-sm` tall, `radius-pill`, `text-sm`, weight-medium, `space-1-5` apart, wrapping only when the row runs out.
- An optional first *All* chip clears the selection, and is on when nothing else is.
- Use ChoiceChips when several options can be on at once. When exactly one is on, use a SegmentedControl: the two must never look alike.

## Do and don't

### Do

- Use it when several options can be on at once.
- Keep each label to a word or two.
- Offer *All* first when an empty selection means everything.

### Don't

- Use it when exactly one option is on. That is a SegmentedControl.
- Show the selection by colour alone. The check mark stays.
