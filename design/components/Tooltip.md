# Tooltip

A short explanation that shows when the pointer rests on something, or when the keyboard reaches it.

**Also called:** hint, hover text, title, info tip
**Belongs to:** storefront and admin

## Use it when

- A button has only an icon, and its name should be readable too.
- A word or a column head raises a small question, such as why *Too early*.

## Use something else

| When you need | Use |
|---|---|
| Something people must know, on a phone too | a line of text on the page |
| A link, a Button or more than two lines | WhyPopover on the storefront, a line on the page in admin |
| What is wrong with a field | FormField, which shows it under the field |
| The numbers behind a chart | the chart's own tip in TrendChart and ComparisonBars |

## In code

```tsx
<Tooltip text="Search">
  <button aria-label="Search" onClick={openSearch}>
    <Icon d={icons.search} />
  </button>
</Tooltip>
```

Its child is one button or link. StatusPill and the heads of DataTable bring it with their `title`. Don't use the HTML `title` for this: the keyboard never shows it.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
Tooltip
  text: string // One short sentence, two lines at most. Plain text: nothing in it can be pressed.
  children: ReactElement<{ 'aria-label'?: string; 'aria-describedby'?: string }> // One button or link. Anything else needs tabIndex={0}, so that the keyboard reaches it too.
```
<!-- /Props -->

## Rules

- **One short sentence,** two lines at most. It adds something; it doesn't repeat the word it stands beside.
- **Nothing essential.** A touch screen has no pointer, so it never shows there.
- **Plain text.** Nothing in it can be pressed.
- **The icon button keeps its `aria-label`.** When the two say the same, screen readers hear it once.

## How it looks and behaves

- `surface-inverse` with `on-inverse` text, `radius-sm`, `text-sm`, `space-1-5` × `space-2-5` padding, `tooltip-max` wide at most. The same on both faces. Tips of a chart are light instead, because they carry the colours of its series.
- Centred under its element, above it where there is no room, and never outside the window. It follows its element when the page scrolls.
- **Pointer:** shows after `delay-tooltip`, and stays while the pointer is on the element or on the tooltip. A press hides it.
- **Keyboard:** shows at once on focus and goes on blur. Escape hides it and leaves the focus where it is.
- A child that isn't a button or a link needs `tabIndex={0}`, or the keyboard can't reach it.
- A clipped table cell keeps the browser's own tip: it only repeats the cell, and a stop on every cell would slow the keyboard down.

## Do and don't

### Do

- Name an icon button with it.
- Keep it to one short sentence.

### Don't

- Put anything essential in it. A touch screen never shows it.
- Put a link or a Button in it.
- Repeat the word it stands beside.
