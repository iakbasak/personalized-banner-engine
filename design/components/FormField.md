# FormField

Labelled controls for editing rules and copy, laid out so a whole rule fits in two compact rows.

**Also called:** input, text field, select, switch, number field
**Belongs to:** admin

## Use it when

- A person changes a value: text, a number with a unit, one of many, on or off.

## Use something else

| When you need | Use |
|---|---|
| Filtering a list while typing | SearchField |
| Any number of a few options | ChoiceChips |
| One of many outside a form, such as how to sort | Select |
| On or off in a form, or narrowing a list ("Personalised only") | Checkbox, in this same file |
| Two to six options that change the view, not a value | SegmentedControl |
| An error that isn't about one field | a line with `role="alert"` beside what failed |
| Showing a value nobody can change here | plain text, or the read-only field for live copy |

## In code

```tsx
<Fields>
  <TextField label="Headline" value={headline} onChange={setHeadline} limit={42} error={headline ? undefined : 'Write a headline.'} />
  <NumberField label="Don’t repeat for" unit="days" max={90} value={days} onChange={setDays} />
  <RangeField label="Priority" value={priority} onChange={setPriority} />
  <SelectField label="Banner layout" options={layouts} value={layout} onChange={setLayout} />
  <FieldGroup label="Show on">
    <ChoiceChips label="Show on" options={pages} value={shown} onChange={setShown} />
  </FieldGroup>
</Fields>
<Switch label={rule.name} checked={rule.enabled} onChange={setEnabled} />
<Checkbox label="Personalised only" checked={only} onChange={setOnly} />
```

All of them come from `src/components/FormField`.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
Fields
  children: ReactNode

TextField
  label: string
  value: string
  onChange: (value: string) => void
  limit?: number // The allowed length, with a counter. Typing never stops at it: the field says by how much the text is too long.
  error?: string // What else is wrong with the value, as the way to fix it: "Write a headline." The field decides when to show it.
  readOnly?: boolean // People may read the value but not change it here. Say next to it how it can be changed.
  multiline?: boolean

NumberField
  label: string
  value: number
  onChange: (value: number) => void // Called only with a number inside the limits. Until then the last good value stays in use.
  unit: string // Sits inside the field, so that number and unit read as one value: days, %.
  min?: number
  max?: number // Give it whenever there is one: the field then says "Use 0 to 90 days." by itself.

RangeField
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number

SelectField
  label: string
  options: { id: T; label: string }[]
  value: T
  onChange: (id: T) => void

FieldGroup
  label: string
  children: ReactNode

Switch
  label: string // What it switches, for screen readers: "Personalisation for Emma". The visible word is always On or Off.
  checked: boolean
  onChange: (checked: boolean) => void

Checkbox
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
```
<!-- /Props -->

## When something is wrong

- **The field says it, right under itself,** and says how to fix it: "Use 0 to 90 days." Never "Invalid value".
- **Most of it comes by itself.** NumberField checks `min`, `max` and whole numbers; TextField checks `limit`. Give `error` only for what the field can't know.
- **It waits.** The message shows when the person leaves the field, not while they type, and goes as soon as the value is right. What is already wrong when the field opens shows at once.
- **The last good number stays in use.** `onChange` on NumberField never runs with a number outside its limits.
- **Never by colour alone:** ✕ and words. A Button that waits for the fix is disabled with the reason beside it.

## How it looks and behaves

- **Layout:** `fields` is a wrapping row (`space-5` × `space-6` gaps, top-aligned, so an error never moves the fields beside it). Each `field` takes only the width its control needs; a multiline TextField takes a whole row.
- **Label:** above the control, `text-ui`, weight-medium, `ink-2`, `space-1-5` above it. Keep labels short ("Show at lifespan", "Stop when overdue by"); the unit goes in the control, not the label.
- **InputGroup** (`input-group`): a number with its unit inside the field ("14 days", "90 %"), `field-number` wide (fits 999 and the unit), tabular figures, with the browser's stepper arrows kept for nudging the value. One border for both, so number and unit read as one value; on focus the whole group takes the `system` border and halo, never the input alone.
- **Select:** SelectField brings Select with `variant="form"`, never the browser's own list.
- **Text and select:** `control-md` tall, `radius-sm`, `line-strong` border on `surface`, as wide as their content. **Focus** on any of them: `system` border plus a `system-soft` halo.
- **Range** (`field--range`, `field-range` wide): `system` accent with its value in a tabular `output`.
- **Choosing pages or other sets:** ChoiceChips, one row of checkable chips. Never a SegmentedControl, which reads as tabs and allows only one.
- **Switch** (`switch`): a pill track, `line-strong` off and `system` on, the knob sliding over `duration-base`; the word beside it says the state ("On"). It works at once, with no Save. It may stand in a table cell or an editor head; `label` names the thing it turns on, for screen readers.
- **Error:** `negative` border and, on focus, a `negative-soft` halo. Under the control ✕ and the message in `negative`, `text-sm`, wrapped inside the field's width. Screen readers hear it when it appears (`aria-live`) and with the field (`aria-describedby`, `aria-invalid`).
- A counter on the label's right (`31/42`) shows a length limit.
- **Keyboard:** the native keys of each control: arrows for a range and a number, Space for a Switch or a Checkbox.

## Do and don't

### Do

- Keep labels short, and put the unit inside the field.
- Say how to fix an error: *Use 0 to 90 days.*
- Make each field only as wide as its value needs.

### Don't

- Write *Invalid value*.
- Show an error while the person is still typing.
- Use a Switch for something that waits for a Save. It works at once.
