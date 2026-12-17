# SearchField

Filters a long list as you type. Used above the copy library, where 58 sets would otherwise run 4,000px down the page.

- A FormField input (`control-md`, `radius-sm`, `line-strong` border, `system` focus ring) with a search icon (`icon-sm`, ink-muted) inside on the left; text starts after it.
- Placeholder names what it searches: *Search products or cases*. Matching is plain and case-insensitive across every name shown in the row.
- Always paired with a live count under the list's filters (`case-list__count`, `text-xs`, tabular): *58 copy sets*, or *9 of 58 copy sets* while filtering. When nothing matches, the list says so in one line and how to fix it.
