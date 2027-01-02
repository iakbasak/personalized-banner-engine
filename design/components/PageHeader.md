# PageHeader

Top of every admin page: the title, one sentence on what the page is for, then the filters that scope everything below.

**Also called:** title bar, page title, hero of an admin page
**Belongs to:** admin

## Use it when

- Every admin page, once, at the top.

## Use something else

| When you need | Use |
|---|---|
| The title of a chart or table | Panel |
| The top of a store page | SiteHeader: category pages have no title band |

## In code

```tsx
<PageHeader title="Overview">How personalised banners perform against a 10% holdout.</PageHeader>
```

## How it looks and behaves

- Title: `text-3xl`/`leading-3xl`, weight-semibold, tracking-tight (type style `type-ui-title`). One per page.
- Description: `text-ui`, ink-muted, at most `measure` wide. Say what the page answers, not what it contains.
- **FilterRow** (`filter-row`): one left-aligned row above the content it scopes, `space-3` × `space-6` gaps. Date range first, then dimension filters (SegmentedControl), then checkboxes. A live count or the date span sits right in `text-sm` ink-muted, with the key number in ink, weight-semibold.
- Filters scope every number below them, so stat cards, charts and tables always agree.
- Pages sit on `surface-canvas`, `admin-max` wide (`admin-max-wide` for the Preview table), `space-8` × `space-10` padding.
