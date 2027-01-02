# Accordion

Sections a shopper opens one by one, with every title always in view.

**Also called:** collapse, expandable sections, disclosure, FAQ list
**Belongs to:** storefront

## Use it when

- One product has two or more kinds of text that different people look for: details, how to use it, delivery.

## Use something else

| When you need | Use |
|---|---|
| Three lists of products in one place | SectionTabs |
| Something everyone must read before they buy | plain text, in sight |
| One copy variant that folds | VariantCard |

## In code

```tsx
<Accordion
  sections={[
    { id: 'details', title: 'Details', content: <p>Velvet matte finish</p> },
    { id: 'delivery', title: 'Delivery and returns', content: <p>Arrives in 2 to 4 working days.</p> },
  ]}
/>
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
Accordion
  sections: { id: string; title: string; content: ReactNode }[] // Two or more. The first is open: it answers what most people look for.
```
<!-- /Props -->

## How it looks and behaves

- Full-width rows between `line-strong` hairlines. Titles are `text-4xl`/`leading-4xl` (`text-3xl` under 820px), weight-regular, in sentence case, with a plus that turns into a minus.
- Text under a title: `text-md`, `ink-2`, `space-6` under it.
- The first section is open: it answers what most people look for. Opening one doesn't close another, so nothing moves away while someone reads.
- It is the browser's own `<details>`, so the page's search finds text in it, and it works before the code has loaded.
- **Keyboard:** Tab goes from title to title, Enter or Space opens and closes.

## Do and don't

### Do

- Start with what most people look for.
- Name a section with the words people look for: *How to use*.

### Don't

- Put the price, the shade or a warning in it.
- Put one Accordion in another.
- Use it for a single section. Show the text.
