# VariantCard

One headline, body and button variant, its automatic copy checks and the decision on it.

- `surface`, `radius-md`, `shadow-raised`, `space-4` × `space-5` padding. Pending variants carry a `warning-line` ring; live ones a `positive` inner edge; rejected ones sit at `opacity-dim`.
- Head: variant and language, who wrote it (*Written by Claude*, *Edited by a person*), and a StatusPill on the right.
- Fields are FormFields with length counters. Editing a live variant sends it back to review.
- Checks list each guardrail with ✓ in `positive` or ✕ in `negative` and the reason, so the result never relies on colour alone.
- *Approve* is disabled until every check passes, with the reason beside it. Nothing reaches the storefront without approval.
