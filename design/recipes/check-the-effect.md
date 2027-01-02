# Check the effect

For seeing what a rule or a setting does to everyone before shoppers notice. Working example: `src/views/admin/Preview.tsx`.

1. **PageHeader:** say that it shows the rules as they are set now.
2. **FilterRow:** ChoiceChips for pages (any number), a SegmentedControl for the banner type (exactly one), a checkbox to hide what isn't affected, and a live count on the right.
3. **PreviewTable:** shoppers down, pages across, each cell drawn with the real components at a small size.
4. **Every cell opens the real page** as that shopper.

**Avoid**

- Screenshots or drawings of the result: they go out of date.
- Colour alone for "affected": the cell also carries a dot and the case's name.
