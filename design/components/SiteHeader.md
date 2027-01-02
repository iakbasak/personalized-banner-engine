# SiteHeader

Store header: the Young Serif wordmark on the left, centred category navigation and line icons on the right.

**Also called:** navbar, top navigation, store header
**Belongs to:** storefront

## Use it when

- Every store page, once, at the top.

## Use something else

| When you need | Use |
|---|---|
| The demo frame | AppBar |
| Admin pages | SideNav with PageHeader |

## In code

```tsx
<SiteHeader page="lips" homeHref="#/store/emma" store="#/store/emma" lang="en" bagCount={bag.length} onOpen={(page, kind) => go({ view: 'store', page, kind })} />
```

It brings the MegaMenu and the SearchPanel with it. On a page outside the menu, such as the bag, `page` is `null`.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
SiteHeader
  page: PageContext | null // null on a page outside the menu: bag, account, quiz.
  homeHref: string // Where the wordmark goes.
  lang: Lang
  bagCount: number // How many products are in the bag.
  onOpen: (page: PageContext, kind?: string | null) => void // Opens a category, and optionally one product type in it.
  store: string // The shopper's store address, such as #/store/emma.

Icon
  d: string
  size?: number
```
<!-- /Props -->

## How it looks and behaves

- No announcement bar above it; the page opens straight on the header.
- `store__bar` is a three-column grid in the `container` column, `space-4` block padding, a `line` hairline under it.
- Wordmark: `font-display`, `text-wordmark`, tracking-tighter. The name set in Young Serif is the logo; there is no drawn mark.
- Navigation: `text-md`, weight-medium, `space-8` apart; the current page and the open Shop menu carry a `stroke-regular` ink underline.
- Icons: 20px line icons on a 24px grid in `control-md` hit areas, each with its name in a Tooltip.
- **Search** opens the SearchPanel. **Account** and **Bag** are links to their pages.
- **Bag:** how many products are in it, as a small inverse pill on the icon and in its label ("Bag, 2 products"). Nothing when it is empty.
- Under 700px the navigation drops to its own scrolling row.

## Do and don't

### Do

- Put it at the top of every store page, once.
- Say in the bag's label how many products are in it.

### Don't

- Put an announcement bar above it.
- Draw a logo. The name set in Young Serif is the logo.
- Use it in the admin.
