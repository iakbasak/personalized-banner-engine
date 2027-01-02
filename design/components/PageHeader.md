# PageHeader

Top of every admin page: the title, one sentence on what the page is for, then the filters that scope everything below.

**Also called:** title bar, page title, hero of an admin page
**Belongs to:** admin

## Use it when

- Every admin page, once, at the top.

## Use something else

| When you need | Use |
|---|---|
| The title of a chart or table | Panel |
| The top of a store page | SiteHeader: category pages have no title band |

## In code

```tsx
<PageHeader title="Overview">How personalised banners perform against a 10% holdout.</PageHeader>
```

Filters that scope the whole page come right under it:

```tsx
<FilterRow count={`${shown.length} of ${all.length} cases`}>
  <SearchField label="Search cases" placeholder="Search cases" value={query} onChange={setQuery} />
  <Filter label="Status">
    <SegmentedControl label="Status" options={statuses} value={status} onChange={setStatus} />
  </Filter>
  <Checkbox label="Personalised only" checked={only} onChange={setOnly} />
</FilterRow>
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
PageHeader
  title: string
  children: ReactNode // One sentence: what the page answers, not what it contains.

FilterRow
  children: ReactNode // SegmentedControl, ChoiceChips, SearchField or Checkbox. Wrap one that needs a visible name in a Filter.
  count?: ReactNode // On the right: a live count ("9 of 58 products") or the dates a range covers.

Filter
  label: string
  children: ReactNode
```
<!-- /Props -->

## How it looks and behaves

- Title: `text-3xl`/`leading-3xl`, weight-semibold, tracking-tight (type style `type-ui-title`). One per page.
- Description: `text-ui`, ink-muted, at most `measure` wide. Say what the page answers, not what it contains.
- **FilterRow** (`filter-row`): one left-aligned row above the content it scopes, `space-3` × `space-6` gaps. Search first when there is one, then the date range, then dimension filters (SegmentedControl), then checkboxes. A live count or the date span sits right in `text-sm` ink-muted, with the key number in ink, weight-semibold.
- Filters scope every number below them, so stat cards, charts and tables always agree.
- Pages sit on `surface-canvas`, `admin-max` wide (`admin-max-wide` for the Preview table), `space-8` × `space-10` padding.

## Do and don't

### Do

- Use one per admin page, at the top.
- Say in one sentence what the page answers.
- Put the filters that scope the whole page right under it.

### Don't

- List what the page contains.
- Use it on the storefront. A category page has no title band.
- Put a filter here that changes only one Panel.
