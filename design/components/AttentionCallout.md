# AttentionCallout

A short list of things that need a person, shown only when there is at least one.

- `warning-soft` fill, `warning-line` ring, `radius-md`, `space-3-5` × `space-4` padding. Title in `warning` with a 16px warning icon, weight-semibold.
- Each item: one sentence that says what is wrong and what it blocks, and one quiet small button that goes there or fixes it ("Review copy", "Open cases", "Last 28 days").
- Most urgent first. Never more than three items; never a success message here.

## Ready-made block

Don't draw this again: `AttentionCallout` in `src/blocks/AttentionCallout.tsx` already combines the callout and its Buttons. It renders nothing when the list is empty.

```tsx
import { AttentionCallout } from '../blocks/AttentionCallout'

<AttentionCallout items={[{ text: '1 copy draft waiting for review.', action: 'Review copy', onAction: openCopy }]} />
```

**Don't use it** for success messages, for tips, or for one field's error: those stay next to the field.
