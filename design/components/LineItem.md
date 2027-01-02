# LineItem

One product in a list of things the shopper already has: the bag, an order.

**Also called:** cart item, basket row, order line, list item
**Belongs to:** storefront

## Use it when

- A list shows products the shopper put in the bag or has bought.

## Use something else

| When you need | Use |
|---|---|
| Products to choose from | ProductCard, in a ProductGrid |
| The steps of a routine | BundleSection |
| Rows of data in admin | DataTable |

## In code

```tsx
<ul>
  <LineItem product={product} image={shadeImage(product, shade)} href="#/store/emma/p/lip-velvet-012" note="003 Poppy" price="$26" action={<Button variant="quiet">Remove</Button>} />
</ul>
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
LineItem
  product: Product
  image: string // Its picture in the shade they have.
  href: string
  note: string // One muted line under the name: the shade, the quantity, when it arrived.
  price?: string
  action?: ReactNode // One quiet Button.
```
<!-- /Props -->

## How it looks and behaves

- A row between `line` hairlines: the packshot in its shade on `surface-muted` (`thumb-md`, `radius-md`), the name in `text-xl`, one muted line, the price, one quiet Button.
- The name leads to the product's page.
- On a phone the Button stands under the text.
- **Removing** is instant, with Undo in a Toast. No dialog: it can be taken back.

## Do and don't

### Do

- Show the product in the shade they chose.
- Name the product in the Button's `aria-label`: *Remove: Velvet Matte Gold Lipstick*.

### Don't

- Use it to sell. That is a ProductCard.
- Put more than one Button in a row.
