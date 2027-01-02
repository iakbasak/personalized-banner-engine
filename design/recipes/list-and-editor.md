# List and editor

For many things of one kind that are opened and changed one at a time. Working example: `src/views/admin/Cases.tsx`.

1. **CaseList on the left:** it holds the page's `h1` and one sentence. Ordered the way the system uses the items, with a StatusPill only for what differs (*Off*).
2. **Editor on the right:** the item's name as `h2`, one sentence, and its on/off switch on the right of the same row, then an ActionMenu if the item has three or more less-used actions.
3. **FormFields in compact rows:** `NumberField` with the unit inside, ChoiceChips in a `FieldGroup` for any number of options, `SelectField` for one of many. Each field shows its own error and keeps the last good value in use.
4. **Under the editor, the effect:** a Panel with a selectable DataTable, and a PreviewPane beside it.

In code: `ListAndEditor` places the two columns, `CaseList` and `Editor` fill them, `Fields` lays out the form.

An action on the whole item, such as *Approve and go live*, goes in `actions` on the Editor, under the fields.

The first item is open when the page loads, so the right side is never empty. Under 1000px the list comes first, then the editor.

**Avoid**

- A Save button when changes apply at once, as they do in Cases. When a change must be approved, use [Review before it goes live](review-before-live.md).
- Opening the editor on a new page or over the list: people lose their place.
- A StatusPill on every row. If they all say the same, none of them helps.
