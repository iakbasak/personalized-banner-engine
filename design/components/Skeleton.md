# Skeleton

Quiet shapes that hold the place of content while it loads.

**Also called:** loader, placeholder, loading state, shimmer, spinner
**Belongs to:** storefront and admin

## Use it when

- Content comes from a server and its shape is known: a product grid, table rows, a few lines of text.

## Use something else

| When you need | Use |
|---|---|
| A Button that is working | the same Button, disabled, with a label that says so: "Drafting…" |
| Nothing to show once it has loaded | EmptyState, through the `empty` prop of DataTable, CaseList or ProductGrid |
| Saying that loading failed | a line with `role="alert"`, and a quiet Button to try again |
| Saying that something is done | Toast |

## In code

```tsx
{products ? <ProductGrid list={products} lang="en" /> : <Skeleton shape="products" label="Loading products" />}
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
Skeleton
  label: string // What is on its way, for screen readers: "Loading products".
  shape: 'products' | 'rows' | 'text' // The shape of what comes: a product grid, table rows, or lines of text.
  count?: number // How many cards, rows or lines. As many as you expect.
```
<!-- /Props -->

## Rules

- **Only for content.** Headings, filters and Buttons that don't depend on the answer are there from the start.
- **As many as you expect,** so the page doesn't jump when the content comes.
- **Don't draw your own.** A fourth shape is a change to this component.

## How it looks and behaves

- **Shapes:** `products` is the store's grid (four across, three under 1100px, two on a phone) with a `surface-muted` card of `radius-lg`; `rows` has one wide column and three narrow ones over a `line` rule; `text` is lines of two lengths.
- **Bones** are `line`, `space-3` tall, `radius-xs`. They fade to `opacity-faint` and back over `duration-pulse`.
- **It waits `delay-skeleton` before it shows,** so a quick answer never flashes.
- Under `prefers-reduced-motion` it stands still.
- **Screen readers** hear the label; the shapes are hidden from them.

## Do and don't

### Do

- Show as many shapes as you expect, so the page doesn't jump.
- Say in the label what is loading.
- Show headings and filters from the start.

### Don't

- Draw a shape of your own.
- Show a spinner.
- Keep it up when loading has failed. Say so, and offer to try again.
