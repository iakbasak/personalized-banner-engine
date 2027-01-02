# SearchPanel

The store's search: a large field under the header, and the products that fit as people type.

**Also called:** search overlay, product search, search bar, autocomplete
**Belongs to:** storefront

## Use it when

- A shopper presses *Search* in the SiteHeader.

## Use something else

| When you need | Use |
|---|---|
| To narrow a list in admin while typing | SearchField |
| To narrow a category by type or price | FilterBar |
| To show where things are | MegaMenu |

## In code

```tsx
<SearchPanel lang="en" productHref={(id) => `#/store/emma/p/${id}`} onClose={close} />
```

SiteHeader already renders it. Use it directly only in a new header. What fits is decided in `src/data/productSearch.ts`: every word must be in the name, type, shade or claims, and names come first.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
SearchPanel
  lang: Lang
  productHref: (productId: string) => string // The address of a product's page.
  onClose: () => void
```
<!-- /Props -->

## How it looks and behaves

- Full width under the header on `surface`, with `shadow-menu`. The field is `text-3xl` (`text-xl` on a phone) over an `ink` line, with a search icon before it and a close button after it.
- **Before typing:** four best sellers, so the panel is never empty.
- **While typing:** a live count, then up to eight products, four across (two under 1100px, one on a phone): packshot, type and shade, name, price.
- **No match:** an EmptyState that says what to try.
- **Keyboard:** it opens with the cursor in the field. Tab goes through the products. Escape closes it and returns to the search button.

## Do and don't

### Do

- Show results while people type, without a button to press.
- Say what to try when nothing fits.

### Don't

- Open it over a page that has its own search.
- Say what this shopper searched for before.
