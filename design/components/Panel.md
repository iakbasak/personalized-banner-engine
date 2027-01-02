# Panel

The container for one chart or table on an admin page.

**Also called:** card, section, box, container
**Belongs to:** admin

## Use it when

- One chart or one table answers one question and needs a title.

## Use something else

| When you need | Use |
|---|---|
| One number | StatCard |
| A product | ProductCard |
| Something a person must act on | AttentionCallout |
| Grouping everything on a page | nothing: panels never sit inside panels |

## In code

```tsx
<Panel title="By case" hint="Select a column to sort">…</Panel>
```

## How it looks and behaves

- `surface`, `radius-md`, `shadow-raised` (a `line` ring with a 2px soft drop) on `surface-canvas`; `space-5` padding; `space-4` between panels.
- Head: title `text-md`, weight-semibold (`type-ui-heading`), and on the right one hint in `text-xs` ink-muted that says how to use it.
- A table view of a chart goes in a `panel__table` disclosure at the bottom.
- No coloured borders or left-edge accents; one panel per question.
