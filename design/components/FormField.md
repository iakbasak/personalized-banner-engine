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
| On or off in a form, or narrowing a list ("Personalised only") | Checkbox, in this same file |
| Two to six options that change the view, not a value | SegmentedControl |
| Showing a value nobody can change here | plain text, or the read-only field for live copy |

## In code

```tsx
<Fields>
  <TextField label="Headline" value={headline} onChange={setHeadline} limit={42} />
  <NumberField label="Don’t repeat for" unit="days" value={days} onChange={setDays} />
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
  limit?: number // Shows how much of the allowed length is used. It informs; it does not stop typing.
  readOnly?: boolean // People may read the value but not change it here. Say next to it how it can be changed.
  multiline?: boolean

NumberField
  label: string
  value: number
  onChange: (value: number) => void
  unit: string // Sits inside the field, so that number and unit read as one value: days, %.
  min?: number
  max?: number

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

## How it looks and behaves

- **Layout:** `fields` is a wrapping row (`space-5` × `space-6` gaps, bottom-aligned). Each `field` takes only the width its control needs; a multiline TextField takes a whole row.
- **Label:** above the control, `text-ui`, weight-medium, `ink-2`, `space-1-5` above it. Keep labels short ("Show at lifespan", "Stop when overdue by"); the unit goes in the control, not the label.
- **InputGroup** (`input-group`): a number with its unit inside the field ("14 days", "90 %"), `field-number` wide (fits 999 and the unit), tabular figures, with the browser's stepper arrows kept for nudging the value. One border for both, so number and unit read as one value; on focus the whole group takes the `system` border and halo, never the input alone.
- **Text and select:** `control-md` tall, `radius-sm`, `line-strong` border on `surface`, as wide as their content. **Focus** on any of them: `system` border plus a `system-soft` halo.
- **Range** (`field--range`, `field-range` wide): `system` accent with its value in a tabular `output`.
- **Choosing pages or other sets:** ChoiceChips, one row of checkable chips. Never a SegmentedControl, which reads as tabs and allows only one.
- **Switch** (`switch`): a pill track, `line-strong` off and `system` on, the knob sliding over `duration-base`; the word beside it says the state ("On"). It works at once, with no Save. It may stand in a table cell or an editor head; `label` names the thing it turns on, for screen readers.
- A counter on the label's right (`31/42`) shows a length limit.
- **Keyboard:** the native keys of each control: arrows for a range, a number and a select, Space for a Switch or a Checkbox.
