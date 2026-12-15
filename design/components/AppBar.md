# AppBar

The dark frame around the demo, never part of the store: what you are looking at, as whom, and why.

- `surface-inverse`, `app-bar-height` tall, `text-sm`. Sticky above everything at `z-app-bar` (static under 820px).
- Left: *View by:* (`on-inverse-muted`) and a dark SegmentedControl (Storefront / Admin).
- Then the shopper picker: pills with an `inverse-ghost-strong` ring; the current shopper is a surface pill in ink, weight-semibold. A `dot-sm` `attention` dot marks a shopper with personalisation off.
- Right: the folded DecisionTrace chip.
- Choosing a shopper opens the category where that shopper's strongest suggestion lives; no suggestion opens Home.
