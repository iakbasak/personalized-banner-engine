# Report on results

For a page that answers "is it working, and what should I do?". Working example: `src/views/admin/Overview.tsx`.

1. **PageHeader:** the page's question in one sentence, and where the numbers come from.
2. **FilterRow:** the date range as a SegmentedControl, with the dates and the comparison period written out. It scopes everything below.
3. **AttentionCallout:** only when something needs a person. Most urgent first, three at most.
4. **StatCards:** up to four. The rate that proves the point first, then volume, then money. Each has a note and a change.
5. **Panel with a TrendChart:** the first card's number, day by day, with the same data as a table under it.
6. **Panel with a DataTable:** the same numbers split by case, sorted the way people think of them.

**Avoid**

- A number without something to compare it with.
- A percentage from too little data: show *Too early* ([When there is no answer yet](no-answer-yet.md)).
- A filter that changes some of the numbers and not others.
- Two y-axes, or a chart for a single number.
