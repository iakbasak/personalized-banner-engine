# Button

Pill-shaped action button: one primary per view, quiet for everything beside it.

- **Storefront:** `btn btn--primary` (surface-inverse fill, on-inverse text) for the one action that adds to the bag; `btn--lg` (control-2xl tall) for the routine section. Never use the system colour on the storefront.
- **System (admin, trace):** `btn` is filled with `system`; hover moves to `system-strong`. `btn--quiet` is surface with a `line-strong` ring; `btn--small` drops to `control-sm` and `text-sm`.
- **Shape and type:** `radius-pill`, `text-ui`/`leading-ui`, `weight-medium`, `space-4` side padding, `control-md` minimum height.
- **Disabled:** `surface-muted` fill and `ink-muted` text; say next to it why it is disabled ("Fix the failed checks to approve").
- **Labels** are verbs in sentence case that say what happens: "Approve", "Review copy", "Add the missing steps, $48". No arrows appended.
- On a banner the CTA is `promo__cta` or `slide__cta` (PersonalisedBanner), not this component.
