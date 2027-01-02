# ConfirmDialog

A short question in front of the page, before something that can't be undone.

**Also called:** dialog, modal, alert dialog, confirmation, delete prompt
**Belongs to:** admin and app bar

## Use it when

- The next press destroys something for good: a draft is deleted, every change is reset.

## Use something else

| When you need | Use |
|---|---|
| A list of actions to pick from | ActionMenu |
| A step that can be taken back | just do it, and offer Undo in a Toast |
| Saying that something is done | Toast |
| Something a person must fix or decide later | AttentionCallout |
| Explaining a banner to a shopper | WhyPopover |
| A form or a list in front of the page | there is no general dialog in Mavera, on purpose: give it a place on the page |

## In code

```tsx
{asking && (
  <ConfirmDialog title="Delete this draft?" confirmLabel="Delete draft" cancelLabel="Keep draft" onConfirm={remove} onCancel={() => setAsking(false)}>
    “Velvet matte, all day” will be gone for good. What shoppers see doesn’t change.
  </ConfirmDialog>
)}
```

Render it only while it is open. It brings both Buttons.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
ConfirmDialog
  title: string // A question that names the thing: "Delete this draft?" Never "Are you sure?"
  children: ReactNode // One or two sentences: what is lost, and what stays.
  confirmLabel: string // The action again, in the same words: "Delete draft".
  cancelLabel: string // What stays when they don't: "Keep draft".
  onConfirm: () => void
  onCancel: () => void // Also called on Escape.
```
<!-- /Props -->

## Rules

- **The title is a question that names the thing.** Never "Are you sure?" or "Warning".
- **The text says what is lost and what stays,** in one or two sentences, and names the item when there is more than one like it.
- **The buttons say what happens:** "Delete draft" and "Keep draft". Never "OK", "Yes" or "Cancel".
- **The button that opens it stays `quiet`.** Red appears only in the dialog, where it means something.
- **Never for a step that can be undone.** People stop reading a question they see every day.
- **Afterwards** a Toast says it is done.

## How it looks and behaves

- `dialog-width` on `surface`, `radius-md`, `shadow-popover`, `space-6` padding, over a `scrim`. It enters over `duration-enter` with `ease-out`.
- **Title:** `text-lg`, weight-semibold. **Text:** `text-ui` in `ink-2`.
- **Buttons:** on the right, the safe one first, then `danger`.
- **Under 700px** it sits near the bottom, where the thumb is, and the buttons stack at `control-xl`, full width, the action on top.
- **Keyboard:** focus starts on the safe button and stays inside. Escape keeps everything. Afterwards focus returns to the button that opened it; if that is gone too, move it to the list it was in.
- It is a native `<dialog>`, so the page behind can't be reached. A click on the veil does nothing: a stray click should neither delete nor hide the question.

## Do and don't

### Do

- Ask a question that names the thing: *Delete this draft?*
- Say what is lost and what stays.
- Name both outcomes on the buttons: *Delete draft*, *Keep draft*.

### Don't

- Ask before a step that can be undone. Do it, and offer Undo in a Toast.
- Write *Are you sure?*, *OK*, *Yes* or *Cancel*.
- Put a form or a list in it.
