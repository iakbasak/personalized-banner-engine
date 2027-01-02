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
| A product in the bag or an order | LineItem |
| Choosing a shade | ShadePicker, on the product's page |
| A chart, a table or a number | Panel or StatCard |

## In code

```tsx
<ProductGrid list={products} lang="en" onAdd={addToBag} productHref={(id) => `#/store/emma/p/${id}`} promo={<PromoCard … />} empty="No product matches. Clear the filter to see all of them." />
```

Always through `ProductGrid`, which sets the columns; `ProductCard` alone is for a place that already has them. Leave `onAdd` out only for a picture of a card.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
ProductCard
  product: Product
  lang: Lang
  onAdd?: (productId: string) => void // Called when the shopper presses Add to bag. Leave it out for a picture of a card, as in admin thumbnails.
  href?: string // The address of its page. Leave it out with onAdd.

ProductGrid
  list: Product[]
  lang: Lang
  promo?: ReactNode // The vertical PersonalisedBanner, in the first cell.
  onAdd?: (productId: string) => void
  productHref?: (productId: string) => string // The address of a product's page.
  empty?: string // What to say when a filter leaves nothing.
  emptyAction?: ReactNode // One quiet Button under it, such as Clear filters.

Price
  p: Product
  className?: string
```
<!-- /Props -->

## How it looks and behaves

- **Container:** `card`, `radius-lg`, `surface-muted`; four columns at desktop, three under 1100px, two under 700px, `space-4` gap (`space-2` on mobile).
- **Media:** square `card__media`; the packshot is contained at 76% so tall and flat products sit at the same visual weight.
- **Text:** `card__cat` (`text-ui`, ink-muted), `card__title` (`text-lg`/`leading-lg`, weight-medium, tracking-tight), `card__price` (`text-md`).
- **Names:** every product has its own name; two cards never share one. Shades are not products of their own: they are picked on the product's page.
- **Price:** US dollars, whole numbers, `$24`. On sale: the old price struck through in ink-muted at `text-sm`, then the new price in `sale-ink`. The price comes from the catalogue, never from banner copy.
- **Hover and focus:** a full-width *Add to bag* (`card__add`, control-xl, surface with `shadow-card-hover`) rises `lift` into place over `duration-base`; hovering it turns it inverse. No quick-view icon. Under 700px there is no hover, so the button stands under the text, always visible, with a `line-strong` ring.
- **Added to the bag:** the count in the SiteHeader goes up and a live region says so. The card itself does not change.
- **Shades:** up to five `swatch`-sized dots (data, not tokens), the card's own first and ringed in ink, then *+3*. A product in one shade shows none. They are a picture: the choice is made on the product's page.
- **The whole card leads to the product's page:** the link is its name, stretched over the card. *Add to bag* stands above it and adds the card's own shade.
- No *Try on* badge on cards.

## Do and don't

### Do

- Always use it through ProductGrid, which sets the columns.
- Give every product its own name.
- Take the price from the catalogue.

### Don't

- Put a badge or a StatusPill on a card.
- Add a quick-view icon.
- Leave out `onAdd` where a shopper can buy.
