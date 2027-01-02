# DecisionTrace

The engine explaining itself: which case won for this shopper on this page, and why the others didn't. Internal; never shown to shoppers.

**Also called:** debug panel, explanation panel
**Belongs to:** app bar, internal

## Use it when

- A colleague needs to see why the engine chose this banner, case by case.

## Use something else

| When you need | Use |
|---|---|
| Explaining a banner to a shopper | WhyPopover |
| Who a case reaches | DataTable in Cases |

## In code

```tsx
<DecisionTrace shopper={shopper} decision={decision} copy={copy} open={open} onOpenChange={setOpen} />
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
DecisionTrace
  shopper: Shopper
  decision: Decision
  copy: ResolvedCopy
  open: boolean
  onOpenChange: (v: boolean) => void
```
<!-- /Props -->

## How it looks and behaves

- **Folded** (default): a pill chip in the app bar, `surface-inverse` with `shadow-trace-chip` (a `system-on-inverse` ring and glow): avatar, "Emma: Tried on, didn't buy" with a `positive-on-inverse` dot, and *See why*. It pulses twice on load (`shadow-nudge`, `duration-nudge`, after `delay-nudge`) and then stays still. With no room in the bar it docks bottom-left.
- **Open:** `trace-width` panel on `surface-inverse-raised`, `radius-lg`, `shadow-trace`, `blur-glass`, entering over `duration-enter`. Click the chip again or press Escape to fold it.
- **Tabs:** Cases (default), Shopper, Copy, on an `inverse-ghost` track.
- **Cases:** numbered by priority. The winner: `surface-inverse-hover` with a `system-on-inverse` ring and filled rank and pill. Matched but outranked: outlined pill. Off or no consent: `opacity-disabled`.
- **Shopper:** a timeline on a `line-inverse` rail; try-ons marked in `system-on-inverse`, orders in `positive-on-inverse`.
- **Copy:** the headline and CTA, then two asset tiles, Image and Background, each tagged **Auto** (`positive-on-inverse`): picked by the engine, not by hand. Then the facts the copy rests on.
- Text is `text-sm`/`leading-sm`; secondary text `on-inverse-muted`; dividers `line-inverse`.

## Do and don't

### Do

- Keep it folded until someone asks why.
- Show the cases that lost too, each with its reason.

### Don't

- Show it to a shopper. They get the WhyPopover.
- Let it cover the store's navigation.
