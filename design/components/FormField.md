# FormField

Labelled inputs for editing rules and copy.

- `field`: label above (`text-ui`, weight-medium, `ink-2`), control below, `space-1-5` apart; fields flow in a grid with `column-min` columns, `space-5` × `space-6` gaps.
- Text, number and select: `control-md` tall, `radius-sm`, `line-strong` border on `surface`. Focus: `system` border plus a `system-soft` halo.
- Units sit after the control in ink-muted ("days"). Number inputs are `field-number` wide.
- Range: `system` accent with its value in a tabular `output`.
- Checkbox: `icon-sm`, `system` accent. **Switch** (`switch`): a pill track, `line-strong` off and `system` on, the knob sliding over `duration-base`; label says the state ("On").
- A counter on the label's right (`31/42`) shows a length limit.
