# SectionTabs

Large text tabs that switch the product grid under a home section.

**Also called:** tabs, big tabs
**Belongs to:** storefront

## Use it when

- Two or three curated product lists share one place on Home.
- A store page asks one question with two to four short answers, and the answer changes the grid below.

## Use something else

| When you need | Use |
|---|---|
| Switching a view or a range in the admin | SegmentedControl |
| Filtering a category | FilterBar |
| Long text of one product, opened title by title | Accordion |
| Going to another page | SiteHeader |

## In code

```tsx
<SectionTabs
  tabs={[{ id: 'best', label: 'Best sellers' }, { id: 'new', label: 'New in' }]}
  value={list}
  onChange={setList}
  more={{ label: 'Shop all products', onClick: openAll }}
/>
<ProductGrid list={lists[list]} lang="en" onAdd={addToBag} />
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
SectionTabs
  tabs: { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
  more?: { label: string; onClick: () => void } // A way to everything, on the right.
```
<!-- /Props -->

## How it looks and behaves

- Each tab is `text-5xl`/`leading-5xl`, weight-medium, tracking-display. The active tab is `ink`; the others `ink-subtle`, which is only valid because the text is 30px. Under 700px the tabs drop to `text-2xl` (22px), so the others turn `ink-muted` to keep 4.5:1.
- `space-8` between tabs; `text-2xl` under 700px.
- *Shop all products* sits on the right in `text-md`, weight-medium.
- **Keyboard:** Tab reaches each tab, Enter or Space shows its list.

## Do and don't

### Do

- Offer two to four short answers.
- Change the grid right below it.

### Don't

- Use it in the admin. That is a SegmentedControl.
- Use it to go to another page.
