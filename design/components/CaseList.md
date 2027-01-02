# CaseList

The master list beside an editor: cases in Cases, copy sets in Copy. Ordered, with the current item raised.

**Also called:** master list, side list, inbox
**Belongs to:** admin

## Use it when

- A person works through many things one at a time and edits the chosen one beside the list.

## Use something else

| When you need | Use |
|---|---|
| Comparing things on the same columns | DataTable |
| Seeing what a row looks like, not editing it | DataTable with a PreviewPane |
| Moving between pages | SideNav |

## In code

```tsx
<ListAndEditor
  list={
    <CaseList
      title="Cases"
      intro="Checked from top to bottom. The first case that fits the page wins."
      label="Cases by priority"
      selected={id}
      onSelect={setId}
      items={rules.map((r) => ({ id: r.id, name: r.name, lead: r.priority, status: !r.enabled && <StatusPill status="off">Off</StatusPill> }))}
    />
  }
>
  <Editor title={rule.name} intro={rule.description} status={<Switch label={rule.name} checked={rule.enabled} onChange={setEnabled} />}>
    <Fields>…</Fields>
  </Editor>
</ListAndEditor>
```

A long list takes `filters` (a SearchField, a SegmentedControl), `count` ("9 of 58 copy sets") and `empty`, and then scrolls inside its column. `wide` on ListAndEditor makes room for two-line items.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
CaseList
  title: string // The page's h1.
  intro: string // One sentence under it: what the order means, or what these things are.
  label: string // For screen readers: "Cases by priority".
  items: CaseListItem[]
  selected: string
  onSelect: (id: string) => void
  filters?: ReactNode // SearchField and filters, for a long list. It then scrolls inside its own column.
  count?: string // A live count, under the filters: "9 of 58 copy sets".
  empty?: string // What to say when nothing matches.

CaseListItem
  id: string
  name: string
  sub?: string // A second line, in muted text.
  lead?: ReactNode // A small number in front, such as a priority.
  status?: ReactNode // A StatusPill or StatusDot, only for what differs from the rest.

Editor
  title: string
  intro?: ReactNode // One sentence on what this thing is or does.
  status?: ReactNode // On the right of the title: the Switch or the StatusPill. Both fit side by side when a thing is switched on and off and also has a state. An ActionMenu for the whole item comes last.
  actions?: ReactNode // Buttons for the whole item, in a row at the bottom: one main action, quiet ones after it.
  children: ReactNode

ListAndEditor
  list: ReactNode
  wide?: boolean // For a list with two-line items.
  children: ReactNode
```
<!-- /Props -->

## How it looks and behaves

- Items are `control-lg` tall, `radius-sm`, `text-ui`; an optional second line in `text-xs` ink-muted, and a StatusPill on the right.
- Hover: `surface-muted`. Current: lifts onto `surface` with `shadow-raised` and weight-medium, with `aria-current`.
- Stacks above the editor under 1000px.
- **Keyboard:** Tab reaches each item, Enter or Space opens it in the editor.

## Cases

- `list-width` wide. **Priority chip** (`case-list__prio`): the case's priority as a small pill on the left: `surface` with a `line` ring, `text-xs`, weight-medium, tabular figures, `control-sm` minimum width. On the current item it turns `system-soft` with `system` text. *Off* pill on switched-off cases.
- **More actions:** an ActionMenu after the Switch: *Move up* and *Move down*, which trade priorities with the neighbour and can be undone, and *Reset this case*, which asks first.
- **Page layout:** two columns. The list runs down the left. On the right, everything starts on the same left edge: the editor card (`surface`, `radius-md`, `shadow-raised`, `space-6` padding; a head with title `text-2xl`, weight-semibold, description and the on/off Switch; then the rule in two compact FormField rows), and under it, `space-4` apart, a SplitView: the reach table and a PreviewPane.

## Copy library

- `list-width-wide`. Lists **every copy set the engine can serve**, one per case × product: the ones people reviewed and the ones the system writes from the template. Nobody has to write copy for all of them.
- **Long lists** (`case-list--scroll`): the list never grows the page. A SearchField filters by product, shade or case; a count under the filter says how many match ("9 of 58 copy sets"), with a plain empty state when nothing does. The column is sticky and its list scrolls inside it (to the viewport's height on desktop, half the screen on phones).
- The standard SegmentedControl, unchanged (each segment as wide as its label), filters by status with counts: All, Review, Live, Auto. Sorted Review first, then Live, then Auto, and within each, sets a demo shopper gets now first.
- Each row: product (one line), case (one line), and its status on the right: a `pill--pending` with the number waiting for review, a `positive` status dot for **Live**, or an `info` status dot for **Auto** (`dot-sm`, labelled for screen readers). A legend under the filter explains the dots.
- **Page layout:** the editor shows the product and case (full-width description), a NowPreview, then variants grouped by language as VariantCards. A set with no custom copy shows the template it uses and one action, **Write custom copy**. *Draft a variant with Claude* sits folded at the bottom.

## Do and don't

### Do

- Say in the intro what the order means.
- Show a status only on the items that differ from the rest.
- Give a long list a search, a count and an empty state.

### Don't

- Use it to compare things on the same columns. That is a DataTable.
- Use it to move between pages. That is SideNav.
- Let a long list grow the page. It scrolls inside its column.
