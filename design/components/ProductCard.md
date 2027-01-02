# ProductCard

The product tile in every grid: packshot on `surface-muted`, then category, name, price and shade.

**Also called:** product tile, item card
**Belongs to:** storefront

## Use it when

- A product appears in a grid and can be bought.

## Use something else

| When you need | Use |
|---|---|
| The product the engine picked | PersonalisedBanner |
| A step in a routine | BundleSection |
| A chart, a table or a number | Panel or StatCard |

## How it looks and behaves

- **Container:** `card`, `radius-lg`, `surface-muted`; four columns at desktop, three under 1100px, two under 700px, `space-4` gap (`space-2` on mobile).
- **Media:** square `card__media`; the packshot is contained at 76% so tall and flat products sit at the same visual weight.
- **Text:** `card__cat` (`text-ui`, ink-muted), `card__title` (`text-lg`/`leading-lg`, weight-medium, tracking-tight), `card__price` (`text-md`).
- **Names:** every product has its own name; two cards never share one. Sibling shades get a name that says how they differ (Velvet Matte Black Suede / Gold / Slim Lipstick).
- **Price:** US dollars, whole numbers, `$24`. On sale: the old price struck through in ink-muted at `text-sm`, then the new price in `sale-ink`. The price comes from the catalogue, never from banner copy.
- **Hover and focus:** a full-width *Add to bag* (`card__add`, control-xl, surface with `shadow-card-hover`) rises `lift` into place over `duration-base`; hovering it turns it inverse. No quick-view icon. Hidden on touch screens.
- **Swatch:** `swatch`-sized dot in the shade colour (data, not a token), the current one ringed in ink.
- No *Try on* badge on cards.
