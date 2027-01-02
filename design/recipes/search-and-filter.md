# Search and filter a list

For a list longer than one screen. Working example: the left column of `src/views/admin/Copy.tsx`.

1. **SearchField:** its placeholder names what it searches.
2. **SegmentedControl under it** for the few states that matter, each with its count.
3. **A live count** (`case-list__count`, `aria-live="polite"`): *9 of 58 copy sets*.
4. **The list** scrolls inside its own column, so the page stays one screen tall.
5. **No match:** one line that says so and what to try.

Beside an editor, CaseList does 3 to 5 with `filters`, `count` and `empty`. Over a DataTable, put the SearchField and the filters in a FilterRow under the PageHeader, and pass `empty` to the table.

The chosen item stays open while people search. On a store category page use the FilterBar instead.

**Avoid**

- A search button: the list filters as people type.
- Clearing the search when someone opens an item.
- Hiding the count when nothing is filtered.
