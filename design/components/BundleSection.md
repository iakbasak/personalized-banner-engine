# BundleSection

A three-step routine sold together, with the steps the shopper already owns marked and left out of the total.

**Also called:** routine, set builder, shop the look
**Belongs to:** storefront

## Use it when

- Products only make sense together, in an order, and the shopper may already own some of them.

## Use something else

| When you need | Use |
|---|---|
| Products that stand alone | ProductCard in a grid |
| One suggested product | PersonalisedBanner |

## In code

```tsx
<BundleSection shopper={shopper} lang="en" onAdd={(productIds) => addToBag(...productIds)} />
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
BundleSection
  shopper: Shopper
  lang: Lang
  onAdd: (productIds: string[]) => void
```
<!-- /Props -->

## How it looks and behaves

- Two columns: a routine image on a product-derived gradient (`--bn-deep`/`--bn-glow` from the shade, as on banners) with numbered `bundle__spot` markers, and the numbered list.
- Title `text-7xl`/`leading-7xl` (`text-6xl` on mobile), tracking-display.
- Each step: number circle (control-lg, `line` ring), thumbnail (`thumb-md` on `surface-muted`, `radius-md`), name `text-xl`, kind or *Already in your routine* (`positive`, weight-medium), price `text-lg`.
- An owned step's price is struck through in ink-muted; the button total counts only missing steps: "Add the missing steps, $46".

## Do and don't

### Do

- Mark the steps the shopper already owns.
- Count only the missing steps in the total on the button.

### Don't

- Use it for products that stand alone.
- Ask a shopper to pay again for a step they own.
