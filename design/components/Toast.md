# Toast

One short message that says something is done, offers Undo when it can, and leaves by itself.

**Also called:** snackbar, notification, flash message, confirmation message
**Belongs to:** storefront and admin

## Use it when

- A press worked, and the result is easy to miss: a product is in the bag, copy went offline.
- A step can be taken back, and Undo is kinder than a question beforehand.

## Use something else

| When you need | Use |
|---|---|
| Asking before something that can't be undone | ConfirmDialog |
| An error | a line with `role="alert"` beside what failed: an error that leaves can't be read |
| Something that needs a person | AttentionCallout |
| A state that lasts | StatusPill |
| Waiting for content | Skeleton |

## In code

```tsx
const toast = useToast()

toast('007 Bold Red is in your bag')
toast('Copy is offline', () => putBack(variant))
```

`useToast` is in `src/components/useToast.ts`. Pages never render a Toast: `ToastProvider` does, once, around the app.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
Toast
  message: string // What happened, in a few words: "Copy is offline".
  onUndo?: () => void // Takes the step back. Adds an Undo button and keeps the toast longer.
  onClose: () => void // Called when its time is up, or after Undo.
```
<!-- /Props -->

## Rules

- **Say what is true now,** in a few words: "Copy is offline". Not "Success!" or "Your changes have been saved successfully".
- **Give `undo` whenever the step can be taken back.** The same step must also be possible on the page, because the toast leaves.
- **One at a time.** A new one replaces the last; they never pile up.
- **Nothing that must be read.** If missing it does harm, it isn't a toast.

## How it looks and behaves

- `surface-inverse` with `on-inverse` text, `radius-pill`, `shadow-chip`, at least `control-xl` tall, `text-ui`. Centred, `space-6` from the bottom (`space-16` under 820px, clear of the folded DecisionTrace), on `z-toast`. The same on both faces.
- **Undo** is underlined, weight-medium; its focus ring is `system-on-inverse`.
- **Time:** 6 seconds, 10 with Undo. It waits while the pointer or the focus is on it.
- **Screen readers** hear it without losing their place: it appears inside a `role="status"` region that is always on the page.
- **Keyboard:** Undo is the last stop of the page. After a press, focus goes back to where it came from.

## Do and don't

### Do

- Say what is true now: *Copy is offline*.
- Give `undo` whenever the step can be taken back.
- Keep the same step possible on the page, because the Toast leaves.

### Don't

- Use it for an error, or for anything that must be read.
- Write *Success!*
- Stack several. A new one replaces the last.
