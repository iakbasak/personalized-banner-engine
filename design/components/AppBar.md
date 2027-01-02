# AppBar

The dark frame around the demo, never part of the store: what you are looking at, as whom, and why.

**Also called:** top bar, demo bar
**Belongs to:** the frame around both faces

## Use it when

- You change what the demo frame shows: the view, the shopper or the decision trace chip.

## Use something else

| When you need | Use |
|---|---|
| Store navigation | SiteHeader |
| Admin navigation | SideNav |
| A page's title and filters | PageHeader |

## In code

```tsx
<AppBar />
```

It takes nothing: it reads the view, the shopper and the trace from the store.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
AppBar
```
<!-- /Props -->

## How it looks and behaves

- `surface-inverse`, `app-bar-height` tall, `text-sm`. Sticky above everything at `z-app-bar` (static under 820px).
- Left: *View by:* (`on-inverse-muted`) and a dark SegmentedControl (Storefront / Admin).
- Then the shopper picker: pills with an `inverse-ghost-strong` ring; the current shopper is a surface pill in ink, weight-semibold. A `dot-sm` `attention` dot marks a shopper with personalisation off.
- Right: the folded DecisionTrace chip.
- Choosing a shopper opens the category where that shopper's strongest suggestion lives; no suggestion opens Home.

## Do and don't

### Do

- Keep it for the demo: the view, the shopper and the decision trace.
- Open a shopper on the category where their strongest suggestion lives.

### Don't

- Put store or admin navigation in it.
- Show it as part of the store. A shopper never sees it.
