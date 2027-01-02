# FilterBar

The row above a category grid: filter, the active filter as a chip, product count and sort.

**Also called:** filter row, sort bar, toolbar
**Belongs to:** storefront

## Use it when

- A shopper narrows or sorts a category grid.

## Use something else

| When you need | Use |
|---|---|
| Filters on an admin page | the FilterRow in PageHeader |
| One choice a shopper makes first ("Under $20", "For lips") | SectionTabs, not SegmentedControl, which belongs to the admin |
| Switching between three curated lists on Home | SectionTabs |

## In code

```tsx
const [filter, setFilter] = useState(noFilter)

<FilterBar products={all} value={filter} onChange={setFilter} lang="en" />
<ProductGrid list={filterProducts(all, filter)} lang="en" onAdd={addToBag} empty="No product matches. Clear the filter to see all of them." />
```

`noFilter` and `filterProducts` come from `src/data/productFilter.ts`. The product types in the panel come from `products`.

## How it looks and behaves

- `filter-btn`: control-lg pill with a `line-strong` ring, ink ring when open.
- `chip-active`: the chosen type as an inverse pill with a remove mark.
- Count and sort sit right; the sort select is borderless with a chevron.
- The open panel (`filter-panel`, `surface-muted`, `radius-md`) holds type pills and the try-on checkbox. It spans the full row.
- Category pages have no header block above this row: no breadcrumb, title or tiles.
