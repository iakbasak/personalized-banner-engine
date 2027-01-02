# Select

One choice from a list that opens, in Mavera's own look instead of the browser's.

**Also called:** dropdown, combobox, listbox, sort menu, picker
**Belongs to:** both

## Use it when

- A person picks exactly one of three or more named values, and only the chosen one needs to stay in sight: how to sort, which layout, which shade by name.

## Use something else

| When you need | Use |
|---|---|
| A value in an admin form | SelectField, part of FormField: it brings this one with it |
| Two to six options that change the view | SegmentedControl |
| Any number of a few options | ChoiceChips |
| Actions, not values | ActionMenu |
| A shade by its colour | ShadePicker |

## In code

```tsx
<Select
  label="Sort by:"
  options={[
    { id: 'featured', label: 'Featured' },
    { id: 'up', label: 'Price, low to high' },
  ]}
  value={sort}
  onChange={setSort}
/>
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
Select
  label: string // Names the choice.
  options: SelectOption<T>[]
  value: T
  onChange: (value: T) => void
  variant?: 'inline' | 'field' | 'form' // `inline` reads as part of a line, with its label before it. `field` is a full-width pill, its label for screen readers only. `form` has its label above, for SelectField.

SelectOption
  id: T
  label: string
  swatch?: string // A colour shown before the label, for shades.
  note?: string // A few muted words after it, such as Sold out. The option can still be picked.
```
<!-- /Props -->

## Variants

| Variant | Look | Where |
|---|---|---|
| `inline` | words in a line, label before them | FilterBar, a row of controls |
| `field` | a pill across the column, label for screen readers only | ShadePicker on the product page |
| `form` | label above a `radius-sm` control | SelectField in admin |

## How it looks and behaves

- **Closed:** the chosen value in weight-medium and a chevron that turns over when it opens. `field` is `control-2xl` tall, `text-lg`, with a `line-strong` ring that turns `ink` on hover; `form` is `control-md` tall with a `line-strong` border, like a TextField.
- **List:** `surface`, `radius-md`, `shadow-popover`, `menu-width` or wider, `space-1-5` from the control. Options are `control-lg` tall, `text-md`; the one under the pointer or the arrow keys is on `surface-muted`, the chosen one carries a check.
- **Room:** it opens down, or up where there is more room, and scrolls inside itself rather than leave the window.
- **Swatch and note:** an option can start with a colour and end with a few muted words, such as *Sold out*. It can still be picked.
- **Keyboard:** Enter, Space or an arrow opens it. Arrows move, Home and End jump, typing goes to the first match, Enter picks, Escape closes without a change. Focus never leaves the control.

## Do and don't

### Do

- Write the options as people say them: *Price, low to high*.
- Put the usual choice first, and start on it.

### Don't

- Use a native `<select>`: its list looks different on every system.
- Hide two options in it. Show both.
- Put actions in it. That is an ActionMenu.
