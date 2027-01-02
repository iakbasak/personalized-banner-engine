# ActionMenu

The less-used actions on one thing, behind one ⋯ button.

**Also called:** dropdown menu, overflow menu, kebab menu, more menu, context menu
**Belongs to:** admin

## Use it when

- One thing has three or more actions that people need now and then: move, copy, reset.

## Use something else

| When you need | Use |
|---|---|
| The main action, or only one or two actions | Button, in plain sight |
| Picking a value | Select, or SelectField in a form |
| Switching between views | SegmentedControl |
| Moving between pages | SideNav in admin, MegaMenu in the store |
| On or off | Switch, part of FormField |

## In code

```tsx
<ActionMenu
  label={`More actions for ${rule.name}`}
  actions={[
    { label: 'Move up', onSelect: moveUp, disabled: isFirst },
    { label: 'Move down', onSelect: moveDown, disabled: isLast },
  ]}
  destructive={{ label: 'Reset this case', onSelect: () => setAsking(true) }}
/>
```

It stands at the end of the thing's head, such as `status` in an Editor.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
ActionMenu
  label: string // Names the thing it acts on: "More actions for Running low".
  actions: [MenuAction, MenuAction, ...MenuAction[]] // At least two beside the destructive one. Fewer than three in all: use quiet Buttons.
  destructive?: MenuAction // What can't be undone. It always stands last, after a line, and opens a ConfirmDialog.
```
<!-- /Props -->

## Rules

- **Never hide the main action in it.** People don't look for what they can't see.
- **Name the thing** in `label`: a page can have several of these.
- **Each action is a verb,** up to four words. No icons.
- **What can't be undone is `destructive`:** it stands last, after a line, and opens a ConfirmDialog. What can be undone does it at once, and a Toast offers Undo.
- **An action that can't be done now** stays in its place, disabled, so the menu always looks the same.

## How it looks and behaves

- **Button:** `control-md`, `radius-pill`, `surface` with a `line-strong` ring, three dots in `ink-2`, with a Tooltip. Hover and open: `surface-muted`. `control-xl` under 700px.
- **List:** `menu-width`, `surface`, `radius-md`, `shadow-popover`, `space-1-5` under the button, from its right edge, or from its left one where there is no room. Items are `control-md` tall (`control-xl` under 700px), `text-ui`, `surface-muted` on hover and focus. The destructive one is `negative`.
- **Keyboard:** Enter, Space or ↓ opens it on the first action, ↑ on the last. Arrows move and wrap, Home and End jump. Escape closes it and returns to the button; Tab leaves it.
- It closes on a press outside. After an action the focus is on its button again.

## Do and don't

### Do

- Name the thing in `label`: a page can have several menus.
- Start each action with a verb, in four words at most.
- Put what can't be undone last, as `destructive`.

### Don't

- Hide the main action in it.
- Use it for one or two actions. Show those as Buttons.
- Remove an action that can't be done now. Disable it, so the menu always looks the same.
