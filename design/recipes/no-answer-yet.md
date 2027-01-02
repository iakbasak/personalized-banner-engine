# When there is no answer yet

Design these together with the page, not after it.

[EmptyState](../components/EmptyState.md) covers the first three rows. DataTable, CaseList and ProductGrid bring it with their `empty` prop.

| Situation | Show | Example |
|---|---|---|
| Nothing matches a search or filter | one sentence on why, and what to change | *No copy sets match. Try another product or case name.* |
| Nothing has been made yet | a title, what happens until then, one quiet Button | *No custom copy yet* in Copy |
| Nothing is left to do | one sentence, no Button | *Nothing is waiting for review. New drafts show up here.* |
| Too little data to trust | a `warning` StatusPill, *Too early*, and the threshold in its Tooltip | uplift under 3,000 impressions |
| No change | *No change*, no arrow | StatCard |
| Switched off | the row in ink-muted with an *Off* pill | Cases |
| A cell has no value | an en dash in ink-muted | DataTable |
| An action can't be done yet | a disabled Button **with the reason beside it** | *Fix the failed checks to approve.* |
| People may read but not change | a read-only field, and one line on how to change it | live copy |

**Avoid**

- "No data", "Error" or "N/A" with nothing else.
- A zero or a percentage where the truth is "we don't know yet".
- A disabled Button without its reason.

**While people wait:** a Button that is working is disabled and says so (*Drafting…*). Content on its way gets a Skeleton in its own shape. Mavera has no spinner, on purpose.
