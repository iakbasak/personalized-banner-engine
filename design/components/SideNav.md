# SideNav

The left navigation of the admin and of the design system site: the pages, with the current one marked.

**Also called:** sidebar, left menu
**Belongs to:** admin and design system site

## Use it when

- People move between the admin's pages, or between the pages of the design system.

## Use something else

| When you need | Use |
|---|---|
| Choosing what to edit on a page | CaseList |
| Changing the view of the same data | SegmentedControl |
| Store categories | SiteHeader |

## In code

```tsx
<SideNav
  title="Admin"
  label="Admin"
  current={tab}
  onSelect={open}
  items={[
    { id: 'cases', label: 'Cases', icon: casesIcon },
    { id: 'copy', label: 'Copy', icon: copyIcon, status: waiting > 0 && <StatusPill status="review">{waiting}</StatusPill> },
  ]}
/>
```

An item with an `href` is a link, so it also opens in a new tab; `onSelect` still runs. A long menu is several of these, one per group, each with its own `title`.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
SideNav
  title: string
  label: string
  items: SideNavItem[]
  current?: string // The current page. Leave it out when the items scroll within one page.
  onSelect: (id: string) => void

SideNavItem
  id: string
  label: string
  icon?: string // An icon's path, drawn on a 24px grid with a 1.5px stroke.
  href?: string // The address of the page, when it has one. The item is then a link, which also opens in a new tab.
  status?: ReactNode // A StatusPill that counts what waits there.
```
<!-- /Props -->

## How it looks and behaves

- `nav-width`, `surface`, a `line` hairline on the right; items are `control-md` tall, `radius-sm`, `text-ui`, weight-medium, `ink-2`.
- Hover: `surface-muted`. Current page: `system-soft` fill with `system` text and icon, and `aria-current="page"`.
- Icons: 16px (`icon-sm`) line icons drawn on a 24px grid with a 1.5px stroke, in the current text colour.
- A StatusPill on the right counts what waits there (copy needing review).
- A small `text-xs` ink-muted title sits above the items. Under 820px the items run in one scrolling row and the title hides.
- **Keyboard:** Tab reaches each page, Enter opens it.

## Do and don't

### Do

- Mark the current page.
- Count what waits there in a StatusPill.
- Give every item an icon, or none.

### Don't

- Use it to choose what to edit on a page. That is a CaseList.
- Use it to change the view of the same data. That is a SegmentedControl.
