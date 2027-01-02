# VariantCard

One headline, body and button variant of a copy set: a one-line summary that opens into its fields, checks and actions.

**Also called:** draft card, copy editor
**Belongs to:** admin

## Use it when

- A piece of copy is written, checked and approved before shoppers see it.

## Use something else

| When you need | Use |
|---|---|
| Showing what is live | NowPreview |
| Editing a rule | FormField |
| Choosing which set to open | CaseList |

## In code

```tsx
<VariantCard variant={v} product={product} open={isOpen} onToggle={toggle} onChange={(patch) => save(v.id, patch)} onDraftFrom={() => copyAsDraft(v)} onDelete={() => remove(v.id)} />
```

The card brings its checks and its Buttons. Only a Button press changes the status.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
VariantCard
  variant: CopyVariant
  product: Product
  open: boolean
  onToggle: () => void
  onChange: (patch: Partial<CopyVariant>) => void
  onDraftFrom: () => void // Copies live or paused copy into a new draft. Live copy itself never changes.
  onDelete: () => void // Called once the person has confirmed: the card asks by itself. Only rejected copy can be deleted.
```
<!-- /Props -->

## How it looks and behaves

- **Summary row** (`variant__summary`, `control-2xl` tall, the whole row toggles, `aria-expanded`): a text icon (`icon-md`, ink-muted; lines of copy, the same for every variant, since the language is in the group heading), *Variant A* (weight-semibold), the headline clipped to one line, who wrote it (*Written by Claude*, *Edited by a person*, *From the template*), a StatusPill and a chevron that turns `turn-flip` when open.
- **Open by default:** variants that need review. Live, paused and rejected ones stay folded until opened.
- **Card:** `surface`, `radius-md`, `shadow-raised`; a pending variant carries a `warning-line` ring. Rejected and paused summaries are ink-muted; a rejected headline is struck through.
- **Statuses and actions** (the only way status changes; typing never changes it):
  - *Needs review*: fields editable. **Approve and go live** (disabled until every check passes, with the reason beside it) and **Reject**.
  - *Live*: fields read-only (`surface-subtle`, `line` border). **Edit as a new draft** copies it into a new variant in review, leaving the live one untouched; **Take offline** pauses it.
  - *Paused*: **Go live again** or **Edit as a new draft**.
  - *Rejected*: **Move back to review**, or **Delete draft**. The card asks first with a ConfirmDialog; `onDelete` runs only after a yes. Live and paused copy can't be deleted.
- **After every change of status** the page shows a Toast with Undo.
- **Length and missing text** show under the field itself, as FormField errors, not in the list of checks.
- **Checks** list each guardrail with ✓ in `positive` or ✕ in `negative` and the reason, so the result never relies on colour alone.
- Variants are grouped by language under a heading with the LanguageFlag, the language and a count.
- **Keyboard:** Tab reaches the summary row, Enter or Space folds and unfolds it; the fields and Buttons follow in reading order.

## Do and don't

### Do

- Open the variants that need review, and fold the rest.
- Say who wrote each variant.
- Give the reason beside *Approve and go live* while it is disabled.

### Don't

- Change the status while someone types. Only a Button changes it.
- Edit live copy. Start a new draft from it.
- Let copy through with a failed check.
