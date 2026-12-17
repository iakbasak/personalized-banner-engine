# FormField

Labelled controls for editing rules and copy, laid out so a whole rule fits in two compact rows.

- **Layout:** `fields` is a wrapping row (`space-5` × `space-6` gaps, bottom-aligned). Each `field` takes only the width its control needs; `field--full` takes a whole row.
- **Label:** above the control, `text-ui`, weight-medium, `ink-2`, `space-1-5` above it. Keep labels short ("Show at lifespan", "Stop when overdue by"); the unit goes in the control, not the label.
- **InputGroup** (`input-group`): a number with its unit inside the field ("14 days", "90 %"), `field-number` wide (fits 999 and the unit), tabular figures, with the browser's stepper arrows kept for nudging the value. One border for both, so number and unit read as one value; on focus the whole group takes the `system` border and halo, never the input alone.
- **Text and select:** `control-md` tall, `radius-sm`, `line-strong` border on `surface`, as wide as their content. **Focus** on any of them: `system` border plus a `system-soft` halo.
- **Range** (`field--range`, `field-range` wide): `system` accent with its value in a tabular `output`.
- **Choosing pages or other sets:** ChoiceChips, one row of checkable chips. Never a SegmentedControl, which reads as tabs and allows only one.
- **Switch** (`switch`): a pill track, `line-strong` off and `system` on, the knob sliding over `duration-base`; the label says the state ("On").
- A counter on the label's right (`31/42`) shows a length limit.
