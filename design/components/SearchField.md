# SearchField

Filters a long list as you type. Used above the copy library, where 58 sets would otherwise run 4,000px down the page.

**Also called:** search box, filter input
**Belongs to:** admin

## Use it when

- A list is longer than one screen and people know part of the name.

## Use something else

| When you need | Use |
|---|---|
| Product search in the store | SearchPanel |
| Entering a value that is saved | FormField |
| Under about ten rows | nothing: the list is short enough to scan |
| Narrowing by a few known states | SegmentedControl |

## In code

```tsx
<SearchField label="Search copy sets" placeholder="Search products or cases" value={query} onChange={setQuery} />
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
SearchField
  label: string // What it searches, for screen readers: "Search copy sets".
  placeholder: string // Names what can be typed: "Search products or cases".
  value: string
  onChange: (query: string) => void
```
<!-- /Props -->

## How it looks and behaves

- A FormField input (`control-md`, `radius-sm`, `line-strong` border, `system` focus ring) with a search icon (`icon-sm`, ink-muted) inside on the left; text starts after it.
- Placeholder names what it searches: *Search products or cases*. Matching is plain and case-insensitive across every name shown in the row.
- Always paired with a live count under the list's filters (`case-list__count`, `text-xs`, tabular): *58 copy sets*, or *9 of 58 copy sets* while filtering. When nothing matches, the list says so in one line and how to fix it.

## Do and don't

### Do

- Name what can be typed: *Search products or cases*.
- Show a live count under it.
- Say how to fix it when nothing matches.

### Don't

- Use it for a list of about ten rows or fewer.
- Use it for a value that is saved. That is a FormField.
