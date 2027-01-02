# MegaMenu

The panel under *Shop*: three big links, two category columns and a strip of trending products.

**Also called:** dropdown, shop menu, flyout
**Belongs to:** storefront

## Use it when

- The shopper opens Shop in the header.

## Use something else

| When you need | Use |
|---|---|
| A short list of actions | ActionMenu, in admin |
| Moving between admin pages | SideNav |
| Finding a product by name | SearchPanel |

## In code

```tsx
<MegaMenu lang="en" onPick={(page, kind) => open(page, kind)} productHref={(id) => `#/store/emma/p/${id}`} onClose={close} />
```

SiteHeader already renders it. Use it directly only in a new header.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
MegaMenu
  lang: Lang
  productHref: (productId: string) => string
  onPick: (c: PageContext, k?: string | null) => void
  onClose: () => void
```
<!-- /Props -->

## How it looks and behaves

- Opens on pointer hover (mouse only) and on click; closes when the pointer leaves the header or on Escape.
- Full width under the header on `surface`, `line` hairline and `shadow-menu` at the bottom; content in the `container` column with `space-14`/`space-16` block padding and `space-10` between columns.
- Big links: `text-3xl`/`leading-3xl`, weight-medium. Column titles: `text-2xl`. Column links: `text-md`, underlined on hover.
- Trending cards are small ProductCards on `surface-muted`, `radius-lg`, paged three at a time. Each leads to its product's page.
- Under 1100px the trending strip hides; under 700px everything stacks and scrolls inside 70% of the viewport.

## Do and don't

### Do

- Open it from *Shop* in the SiteHeader.
- Close it on Escape and when the pointer leaves the header.

### Don't

- Use it for a short list of actions. That is an ActionMenu.
- Use it in the admin.
