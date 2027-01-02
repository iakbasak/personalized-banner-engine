# AttentionCallout

A short list of things that need a person, shown only when there is at least one.

**Also called:** alert list, to-do banner, warning box
**Belongs to:** admin

## Use it when

- At least one thing is blocked or misleading until a person acts.
- Each item has one clear next step.

## Use something else

| When you need | Use |
|---|---|
| Good news or a confirmation | Toast, or nothing when a changed StatusPill already says it |
| One field's error | FormField, which shows the message under the field |
| A single row's state | StatusPill in that row |

## In code

```tsx
<AttentionCallout items={[{ text: '1 copy draft waiting for review.', action: 'Review copy', onAction: openCopy }]} />
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
AttentionCallout
  items: AttentionItem[]
  label?: string
  heading?: 'h2' | 'h3'
```
<!-- /Props -->

## How it looks and behaves

- `warning-soft` fill, `warning-line` ring, `radius-md`, `space-3-5` × `space-4` padding. Title in `warning` with a 16px warning icon, weight-semibold.
- Each item: one sentence that says what is wrong and what it blocks, and one quiet small button that goes there or fixes it ("Review copy", "Open cases", "Last 28 days").
- Most urgent first. Never more than three items; never a success message here.
- It is a ready-made block in `src/blocks/`: it brings its own Buttons and renders nothing when the list is empty.

## Do and don't

### Do

- Say in one sentence what is wrong and what it blocks.
- Give each item one Button that goes there or fixes it.
- Put the most urgent item first.

### Don't

- List more than three items.
- Use it for good news or a confirmation.
- Keep it on the page when nothing needs a person.
