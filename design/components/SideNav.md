# SideNav

The admin's left navigation: four destinations, each with a line icon.

- `nav-width`, `surface`, a `line` hairline on the right; items are `control-md` tall, `radius-sm`, `text-ui`, weight-medium, `ink-2`.
- Hover: `surface-muted`. Current page: `system-soft` fill with `system` text and icon, and `aria-current="page"`.
- Icons: 16px (`icon-sm`) line icons drawn on a 24px grid with a 1.5px stroke, in the current text colour.
- A StatusPill on the right counts what waits there (copy needing review).
- A small `text-xs` ink-muted title sits above the items. Under 820px the items run in one scrolling row and the title hides.
