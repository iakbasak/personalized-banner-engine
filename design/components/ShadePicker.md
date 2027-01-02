# ShadePicker

Every shade of one product as a row of colours, with the same choice by name under it.

**Also called:** swatch picker, colour picker, variant selector, colour swatches
**Belongs to:** storefront

## Use it when

- A shopper picks the shade of one product, on its page.

## Use something else

| When you need | Use |
|---|---|
| To show that a product has shades, without choosing | the dots on a ProductCard |
| One of many things that have no colour | Select |
| Help with which shade to take | QuizQuestion |

## In code

```tsx
const [shade, setShade] = useState(ownShade(product))

<ShadePicker shades={shadesOf(product)} value={shade} onChange={setShade} lang="en" />
<Smear product={product} hex={shade.hex} />
```

`shadesOf` and `ownShade` come from `src/data/shades.ts`. A shade changes everything that shows the product: the packshot (`shadeImage`), the Smear, and what goes into the bag (`inShade`).

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
ShadePicker
  shades: Shade[] // Two or more. Sold-out ones stay in the list: people look for them by name.
  value: Shade
  onChange: (shade: Shade) => void
  lang: Lang

Smear
  product: Product
  hex: string
  close?: boolean // So near that it fills its frame.
```
<!-- /Props -->

## Sold out

- **A sold-out shade stays,** with a line across its colour and *Sold out* beside its name. People look for a shade by name, and would think it never existed.
- **It can be picked,** so they can see it. The Button then says *Sold out*, is disabled, and the line under it says so and points to the others.

## How it looks and behaves

- **Colours:** circles in `control-xl` cells, `space-2` apart (`space-1` under 820px), all in one row; they shrink before they wrap. The chosen one has an `ink` ring with a gap. The colours are data, not tokens.
- **By name:** a Select with `variant="field"`, each option with its colour.
- **Note:** one line on what the colour is like: "Deep red with a blue undertone". Screen readers hear it when the shade changes.
- **Smear:** the make-up spread out in the shade, as cream, liquid or powder. `close` fills its frame. It is a picture (`aria-hidden`), so the shade's name must stand near it.
- **Keyboard:** the colours are one group of radio buttons: Tab reaches it, arrows move and choose.

## Do and don't

### Do

- Name every shade, and say what it is like in a few words.
- Keep sold-out shades in the row.
- Change the packshot with the shade.

### Don't

- Show the colours without their names.
- Use it for a product that comes in one shade.
- Use it to filter a grid.
