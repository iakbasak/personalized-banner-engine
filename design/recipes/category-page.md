# Category page

For a store page that lists one category. Working example: `src/views/Storefront.tsx`.

1. **SiteHeader**, then straight to the content: no title band, no breadcrumb. The `h1` is visually hidden.
2. **FilterBar:** filter, active filter, count, sort.
3. **Product grid** (`ProductGrid`): four columns on desktop, two on mobile. Each card leads to its [product page](product-page.md).
4. **First cell: the vertical PersonalisedBanner**, only when a case fits. Its product is left out of the grid.
5. **WhyPopover on the banner,** always.

A page of hand-picked products, such as *New in*, is the same page without step 4. Its `h1` names the collection, and its products are a list of ids in `src/data/`.

Without consent, or without a case that fits, the page is the grid alone.

**Avoid**

- The `system` colour, semibold text, StatusPills or badges: those are admin only.
- A slider on a category page.
- Prices or discounts in banner copy: they come from the catalogue.
