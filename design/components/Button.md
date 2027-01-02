# Button

Pill-shaped action button: one main action per view, quiet for everything beside it.

**Also called:** CTA, action, primary button, submit
**Belongs to:** storefront and admin

## Use it when

- A person does something: approve, add to bag, review copy, reset.
- An AttentionCallout, a VariantCard or a form needs an action. Those blocks use this same Button.

## Use something else

| When you need | Use |
|---|---|
| A menu entry or a link whose label is a place ("Cases", "Lips") | SiteHeader, SideNav or a link |
| Picking exactly one of a few | SegmentedControl |
| Picking any number of many | ChoiceChips |
| The call to action on a banner | `promo__cta` or `slide__cta`, part of PersonalisedBanner |
| Asking before something that can't be undone | ConfirmDialog, which brings its own Buttons |
| Three or more less-used actions on one thing | ActionMenu |
| A list of things that need a person | the AttentionCallout block, which brings its own Buttons |

## Pick a variant

| Where | Variant | Sizes | How many |
|---|---|---|---|
| Admin and trace, the main action | `system` (default) | `medium`, `small` | one per view, or one per card that has its own decision |
| Admin, trace or storefront, everything beside the main action | `quiet` | `medium`, `small` | as needed |
| The last step of something that can't be undone | `danger` | `medium` | only inside a ConfirmDialog, which brings it |
| Storefront, adds to the bag or starts a flow | `storefront` | `large`, `medium` | one per section |

## In code

```tsx
import { Button } from '../components/Button'

<Button onClick={approve}>Approve and go live</Button>
<Button variant="quiet" onClick={reject}>Reject</Button>
<Button variant="storefront" size="large">Find my shade</Button>
```

## Rules

- **Never** `system` on the storefront, and it is the default: always set the variant there. The system colour doesn't reach a shopper.
- **Never** `danger` on a page. The button that starts a deletion is `quiet`; the red one is the last step, in the ConfirmDialog.
- **Labels** are verbs in sentence case that say what happens: "Approve", "Review copy", "Add the missing steps, $48". No arrows appended, never "Submit" or "Learn more".
- **Disabled:** say next to it why ("Fix the failed checks to approve").
- **No `className` or `style`:** the component doesn't accept them. A new look is a new variant: document it here, add it to `design/components.json`, then build it.

## Tokens

- **`system`:** `system` fill, `on-system` text; hover `system-strong`. CSS: `btn`.
- **`quiet`:** `surface` with a `line-strong` ring; hover `surface-muted`. CSS: `btn btn--quiet`.
- **`danger`:** `negative` fill, `on-negative` text; hover `negative-strong`. CSS: `btn btn--danger`.
- **`storefront`:** `surface-inverse` fill, `on-inverse` text; hover `surface-inverse-hover`. CSS: `btn btn--primary`.
- **Shape and type:** `radius-pill`, `text-ui`/`leading-ui`, `weight-medium`, `space-4` side padding.
- **Sizes:** `small` is `control-sm` with `text-sm`; `medium` is `control-md`; `large` is `control-2xl` with `text-lg`.
- **Disabled:** `surface-muted` fill and `ink-muted` text; `quiet` keeps its `surface` fill.

## Do and don't

### Do

- Use one main action per view, and `quiet` for everything beside it.
- Say what happens, with a verb: *Approve*, *Add to bag*, *Review copy*.
- Say why next to a disabled Button.

### Don't

- Use `system` on the storefront. Set `variant="storefront"` there.
- Show `danger` on a page. It belongs in a ConfirmDialog.
- Write *Submit* or *Learn more*, or add an arrow to a label.
