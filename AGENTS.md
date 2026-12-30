# Working on Mavera

Start here before any UI work. This file only points; the rules live in the files it names.

## Find what you need

| Task | Read first | Working example |
|---|---|---|
| Any action or button | `design/components/Button.md` | `src/views/admin/Copy.tsx` |
| "Something needs a person" | `design/components/AttentionCallout.md` | `src/views/admin/Overview.tsx` |
| Any other component | `design/components/<Name>.md`; the list is in `DESIGN.md` under Components | the file or class named in `design/components.json` |
| A colour, size, space or duration | `design/tokens.json`, by each token's usage note | `src/ds/mavera.css` |
| Voice, layout, type | `design/README.md` | |
| Banner logic, copy, guardrails | `README.md` under How it works | `src/engine/` |

## Work from the top layer down

1. **Block** (`src/blocks/`): a ready-made combination. If one fits, use it and stop.
2. **Component** (`src/components/`, or a class listed in `design/components.json`): use it with the variants it has.
3. **Token** (`design/tokens.json`): only when you build or change a component.

If no block, component, variant or token fits, don't improvise. Say what is missing and propose it. Once agreed, write the guideline or usage note first, then the code.

## Before you finish

- `npm run lint:system`: hand-written copies of components, unknown variants, raw values. Each finding names what to use instead.
- `npm run check`: everything CI runs except the browser tests.

Never quiet a finding by adding a file to `design/components.json` or a token to `design/tokens.json` without saying so in your summary.
