# QuizPanel

An editorial band on `surface-blush` with product tiles floating around a centred call to action.

**Also called:** editorial band, call-to-action section
**Belongs to:** storefront

## Use it when

- One editorial invitation breaks up the home page. One per page.

## Use something else

| When you need | Use |
|---|---|
| A suggestion for this shopper | PersonalisedBanner |
| Products to buy now | ProductCard in a grid |
| The questions themselves | QuizQuestion |

## In code

```tsx
<QuizPanel lang="en" onStart={openQuiz} />
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
QuizPanel
  lang: Lang
  onStart: () => void
```
<!-- /Props -->

## How it looks and behaves

- `radius-lg`, `panel-min` tall, `space-16` × `space-10` padding; headline `text-8xl`/`leading-8xl` (`text-6xl` on mobile).
- Tiles use the product's banner gradient and a `shadow-packshot` drop; two are tilted by `tilt-sm` and `tilt-md`. Tiles are decoration (`aria-hidden`).
- Under 1100px two tiles hide; under 700px all do.

## Do and don't

### Do

- Use one per page.
- Ask for one thing, with one call to action.

### Don't

- Use it for a suggestion to one shopper. That is a PersonalisedBanner.
- Give the floating products a meaning. They are decoration.
