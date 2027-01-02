# EmptyState

Says why there is nothing to show, and what to do about it.

**Also called:** blank slate, zero state, no results, no data
**Belongs to:** storefront and admin

## Use it when

- Nothing has been made yet.
- A search or a filter has no match.
- Nothing is left to do.

## Use something else

| When you need | Use |
|---|---|
| Content that is still on its way | Skeleton |
| One cell without a value | `NoValue`, part of DataTable |
| Too few numbers to trust | StatusPill with `status="warning"`: *Too early* |
| Loading failed | a line with `role="alert"`, and a quiet Button to try again |

## In code

```tsx
<EmptyState title="No custom copy yet" action={<Button variant="quiet" onClick={write}>Write custom copy</Button>}>
  Until you write some, the banner uses the safe template.
</EmptyState>

<EmptyState action={<Button variant="quiet" onClick={clear}>Clear filters</Button>}>No page matches these filters.</EmptyState>

<EmptyState>Nothing is waiting for review. New drafts show up here.</EmptyState>
```

DataTable, CaseList and ProductGrid bring it with `empty`.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
EmptyState
  title?: string // Only when nothing has been made yet. Leave it out when a filter simply has no match.
  children: ReactNode // Why there is nothing, and what to change or what happens until then.
  action?: ReactNode // One quiet Button.
```
<!-- /Props -->

## Which one

| Situation | Title | Text | Button |
|---|---|---|---|
| Nothing made yet | what is missing: *No custom copy yet* | what happens until then | the one that makes the first |
| No match | none | what was looked for, and what to change | *Clear filters*, when filters are the reason |
| Nothing left to do | none | that it is done, and what shows up here later | none |

## Rules

- **Say why.** Never "No data" or "Nothing here".
- **One step at most,** and only if there is one. It is always a `quiet` Button.
- **No illustration and no icon.** In Mavera the products carry the colour.
- **Don't blame.** "No lipsticks under $10. Try a higher price." Not "Your search returned 0 results".

## How it looks and behaves

- **With a title** (`empty-copy`): on `surface-canvas`, `radius-md`, `space-5` padding, the title in bold, the text `text-ui` and ink-muted.
- **Without one** (`empty-state`): ink-muted text on the page's own ground, `space-12` above and below, in the place where the content would be.
- The Button stands under the text, on the left.
- **Keyboard:** the Button is the only stop.

## Do and don't

### Do

- Say why there is nothing.
- Offer one `quiet` Button, if there is a next step.

### Don't

- Write *No data* or *Nothing here*.
- Blame the person: *Your search returned 0 results*.
- Add an illustration or an icon.
