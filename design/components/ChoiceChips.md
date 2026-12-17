# ChoiceChips

A row of checkable chips for choosing any number of options: the pages a case shows on, the pages a table shows.

- Each chip is a real checkbox inside a label, so it is announced and toggled as one; Space toggles it, the focus ring sits on the chip.
- **Off:** `surface` with a `line-strong` ring, `ink-2` text. **Hover:** `ink-muted` ring, ink text. **On:** `system-soft` fill, `system-line` ring, `system` text and a 16px check mark, so the state never relies on colour alone.
- `control-sm` tall, `radius-pill`, `text-sm`, weight-medium, `space-1-5` apart, wrapping only when the row runs out.
- An optional first *All* chip clears the selection, and is on when nothing else is.
- Use ChoiceChips when several options can be on at once. When exactly one is on, use a SegmentedControl: the two must never look alike.
