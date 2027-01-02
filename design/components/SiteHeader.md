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

## How it looks and behaves

- No announcement bar above it; the page opens straight on the header.
- `store__bar` is a three-column grid in the `container` column, `space-4` block padding, a `line` hairline under it.
- Wordmark: `font-display`, `text-wordmark`, tracking-tighter. The name set in Young Serif is the logo; there is no drawn mark.
- Navigation: `text-md`, weight-medium, `space-8` apart; the current page and the open Shop menu carry a `stroke-regular` ink underline.
- Icons: 20px line icons on a 24px grid in `control-md` hit areas.
- Under 700px the navigation drops to its own scrolling row.
