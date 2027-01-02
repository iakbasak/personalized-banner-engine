# PreviewTable

Every shopper on every page at once, so a rule change can be checked in one look.

**Also called:** matrix, overview grid
**Belongs to:** admin

## Use it when

- A rule changed and its effect on every shopper and page must be checked in one look.

## Use something else

| When you need | Use |
|---|---|
| Comparing numbers | DataTable |
| One shopper | PreviewPane |

## In code

```tsx
<PreviewTable shoppers={shoppers} pages={pages} onlyPersonal={only} onOpen={(shopperId, page) => go({ view: 'store', shopperId, page })} />
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
PreviewTable
  shoppers: Shopper[]
  pages: PageContext[]
  onlyPersonal: boolean // Blanks the cells where no case fired, so the ones that did stand out.
  onOpen: (shopperId: string, page: PageContext) => void
```
<!-- /Props -->

## How it looks and behaves

- Lined table in a `surface` card (`radius-md`, `shadow-raised`): `line` rules between every row and column. Head on `surface-subtle`; each page head names its banner type (Home slider, Category banner).
- The shopper column is sticky on the left (`column-min`), with name, one-line history and a warning pill when personalisation is off.
- **Cells** show what the shopper would see: the hero slide on Home; on a category page, the start of the first row, the vertical banner and the next product, rendered at full size and scaled to the column (`column-preview` minimum). A cell where a case fired is tinted `system-tint` and labelled with a `system` dot and the case name; a cell with no banner shows its products at `opacity-faint` and "No banner".
- **Filters** above (FilterRow): Page as ChoiceChips with *All* first, Banner type as a SegmentedControl, *Personalised only* (blanks the rest to a dash) and a live count, "10 of 35 slots personalised".
- Selecting a cell opens that shopper on that page in the storefront.
- **Keyboard:** every cell is a button: Tab to it, Enter opens that shopper on that page.

## Do and don't

### Do

- Show what the shopper would really see in each cell.
- Name the case in every cell where one fired.
- Show a live count beside the filters.

### Don't

- Use it to compare numbers. That is a DataTable.
- Mark a cell by its tint alone. The case name stays.
