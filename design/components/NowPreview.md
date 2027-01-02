# NowPreview

The answer to "what does a shopper see for this banner right now?", at the top of a copy set: the banner itself, not a description of it.

**Also called:** live preview, current state
**Belongs to:** admin

## Use it when

- Before editing, people need to see what shoppers get right now, in each language.

## Use something else

| When you need | Use |
|---|---|
| What one chosen shopper sees | PreviewPane |
| All shoppers at once | PreviewTable |
| A draft's fields and checks | VariantCard |

## In code

```tsx
<NowPreview caseId={entry.caseId} product={product} anchor={anchor} layout={rule.layout} copy={copy} />
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
NowPreview
  caseId: CaseType
  product: Product
  anchor?: Product // The product the shopper already owns, when the case pairs two.
  layout: BannerLayout
  copy: CopyEntry[] // The whole copy library. The banner resolves its words from it, exactly as the store does.
```
<!-- /Props -->

## How it looks and behaves

- A `surface-muted` panel (`radius-md`, `space-4` padding) holding one column per language, side by side (`space-4` gap; stacked under 820px).
- Each column: a head (LanguageFlag, the language in `text-sm` weight-medium, a StatusPill **Live** or **Auto**, and where the copy comes from on the right in ink-muted: *Variant A*, *Variant A and B, split*, or *From the template*), then the PersonalisedBanner rendered live at the column's width with the copy shoppers get in that language.
- **Auto** (`info`) means no reviewed copy exists for that language: the system writes the banner from the case's template, which only ever states the product, the shade and a catalogue claim.
- Under the panel, a full-width `editor__note` repeats the one rule people need: edits never change live copy.

## Do and don't

### Do

- Put it at the top of a copy set, before anything that can be edited.
- Show every language side by side.
- Mark each one *Live* or *Auto*.

### Don't

- Describe the banner in words. Show the banner itself.
- Use it for what one chosen shopper sees. That is a PreviewPane.
