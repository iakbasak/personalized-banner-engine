# PreviewPane

The sticky column beside a table that shows what the selected row looks like to a shopper. Together they form a **SplitView**: the list on the left, the picture on the right.

**Also called:** side preview, detail pane
**Belongs to:** admin

## Use it when

- Choosing a row should show what that row looks like to a shopper.

## Use something else

| When you need | Use |
|---|---|
| Editing the chosen thing | CaseList with an editor |
| What is live for a copy set | NowPreview |
| Comparing all rows at once | PreviewTable |

## In code

```tsx
<div className="split">
  <Panel title="Who gets it right now">
    <DataTable … selected={id} onSelect={setId} />
  </Panel>
  <Panel kind="preview" title={`What ${shopper.name} sees`}>
    <Banner match={match} layout={layout} copy={copy} lang="en" />
  </Panel>
</div>
```

## How it looks and behaves

- **SplitView** (`split`): table panel in the remaining width, PreviewPane `preview-pane` wide on the right, `space-4` apart. It sits under the editor it belongs to and starts on the same left edge. Under 1100px the pane drops below the table.
- **PreviewPane:** a Panel, sticky under the app bar. Title says whose view it is ("What Emma sees"); a SegmentedControl switches between the pages where it applies; the banner sits on a `surface-canvas` stage at its real proportions: a hero slide as a thumbnail, a vertical banner at `promo-preview` width. A `text-sm` caption says which case won on that page, or that none did.
- **Selection:** clicking a row or pressing Enter on it moves the preview; the selected row is tinted `system-tint` with its name in `system` and `aria-selected`. By default the first shopper the case reaches is selected.
- Used in **Cases** ("Who gets it right now"). The table is a DataTable with selectable rows, a filter in its head and sortable columns.

## Do and don't

### Do

- Say whose view it is: *What Emma sees*.
- Select the first row by default, so the pane is never empty.
- Show the banner in its real proportions.

### Don't

- Edit in it. That is a CaseList with an editor.
- Use it to compare every shopper at once. That is a PreviewTable.
