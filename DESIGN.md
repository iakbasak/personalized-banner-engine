# Design system

The storefront and the admin are built on one design system, **Mavera**. It was designed in a Claude Design System and is mirrored in this repository, so the code and the system cannot drift apart:

| What | Where |
|---|---|
| Tokens, the single source of every value | [`design/tokens.json`](design/tokens.json) |
| Brand book: voice, colour, type, shape, motion, layouts | [`design/README.md`](design/README.md) |
| Component guidelines, one file per component | [`design/components/`](design/components) |
| Compiled CSS variables (generated, do not edit) | `src/ds/tokens.css` |
| Component stylesheet, tokens only | `src/ds/mavera.css` |
| Token compiler | `scripts/build-tokens.mjs` |
| Token check | `scripts/check-tokens.mjs` |

## Two faces, one set of tokens

- **Storefront:** what a shopper sees. Black, white and product colour. Weight-medium type set tight, large radii, packshots on grey wells, and almost no shadows.
- **System UI:** the admin and the decision trace, where a merchandiser runs the engine. It adds exactly one colour of its own, `system` indigo, for selection, primary actions, the personalised chart series and the focus ring. Cards sit on a light canvas with a hairline ring and a soft 2px drop; the trace is a dark glass panel ringed in `system-on-inverse`.

`system` never reaches a shopper, and the storefront never uses semibold.

## Every value is a token

Every colour, size, space, radius, line weight, font size, weight, duration, easing, angle, opacity and z-index on these screens is a token, read in CSS as `var(--name)`. The 234 tokens fall into these families:

| Family | Count | Examples |
|---|---|---|
| `color` | 50 | `surface`, `surface-canvas`, `ink`, `ink-muted`, `brand`, `system`, `system-soft`, `positive`, `warning-soft`, `chart-reference` |
| `text` | 39 | `text-sm` … `text-8xl`, `leading-*`, `weight-medium`, `tracking-display`, `measure` |
| `fluid` | 45 | hero slide measures in container units: `slide-headline` (4.8cqi), `slide-chip-*`, `slide-m-*` |
| `size` | 31 | `container`, `control-xs` … `control-2xl`, `icon-sm`, `trace-width`, `column-preview` |
| `spacing` | 17 | a 4px base with half steps: `space-0-5`, `space-1`, `space-1-5` … `space-24` |
| `shadow` | 11 | `shadow-raised`, `shadow-popover`, `shadow-trace`, `shadow-packshot-lg` |
| `transform` | 9 | `tilt-promo`, `tilt-anchor`, `lift`, `turn-caret` |
| `zIndex` | 8 | `z-raised` … `z-trace` |
| `duration`, `easing` | 6 + 3 | `duration-fast`, `duration-enter`, `ease-out` |
| `radius` | 6 | `radius-2xs` … `radius-lg`, `radius-pill` |
| `opacity` | 5 | `opacity-faint`, `opacity-disabled`, `opacity-soft` |
| `stroke` | 3 | `stroke-hair`, `stroke-regular`, `stroke-bold` |
| `effect` | 1 | `blur-glass` |

Plus 15 type styles in four groups (Display, Text, Brand, Interface), prefixed `type-` so their classes never collide with component classes.

Every token has a usage note that says where it is used and, for text colours, the contrast on the grounds it is used on. Every text pair is at least 4.5:1; status colours always come with a word, an arrow or a mark.

**What is not a token:** data. A product's shade, the banner gradient the engine computes from it (`--bn-deep`, `--bn-glow`, set inline), and chart geometry come from the catalogue and the numbers.

## Enforced, not hoped for

`npm run build` runs two steps first:

1. `npm run tokens` compiles `design/tokens.json` into `src/ds/tokens.css`, laid out the way the design system page compiles it.
2. `npm run lint:tokens` scans the stylesheet and fails the build on any hex colour, colour function, named colour, raw length, time or angle, raw font weight, opacity or z-index.

Allowed literals are 0, percentages, `fr`, viewport units, unitless ratios and multipliers inside `calc()`, breakpoints inside `@media` and `@container` conditions, and anything inside `url()`. To use a new value, add a token to `design/tokens.json` with a usage note, then use `var(--name)`.

```
$ npm run lint:tokens
check-tokens: src/ds/mavera.css uses design-system tokens only.
```

The stylesheet the app loads is the same file the design system publishes as its component stylesheet, and every component preview in the design system is built from its classes, so a preview and the screen it documents cannot differ.

## Components

**Storefront:** SiteHeader, MegaMenu, PersonalisedBanner (hero slide and vertical category banner), WhyPopover, SectionTabs, FilterBar, ProductCard, BundleSection, QuizPanel, Button, Badge.

**System UI:** AppBar, SegmentedControl, DecisionTrace, SideNav, PageHeader (with FilterRow), AttentionCallout, StatCard (with Delta), Panel, TrendChart, DataTable (with ComparisonBars), StatusPill, PreviewTable, CaseList, FormField, VariantCard.

Each has a guideline in [`design/components/`](design/components): what it is for, its parts, the tokens it uses, its states, and the do's and don'ts.

## Admin UX principles

The admin is built for a merchandiser who opens it with one of three questions: *Is it working? Does anything need me? Which case is strong and which is weak?*

- **Filters scope everything below them.** One row, date range first (Last 7 days, Last 28 days, This month, Last 90 days), with the comparison period written out. Stat cards, the chart and the table always agree.
- **Show the comparison, not just the number.** Click-through is shown against a 10% holdout; every stat card says how it moved against the previous period, with an arrow, never colour alone.
- **Say when a number shouldn't be trusted.** A case with fewer than 3,000 impressions in the range shows *Too early* instead of an uplift.
- **Surface what needs a person.** *Needs attention* lists copy waiting for review, switched-off cases and thin data, each with one button that goes there.
- **See it as the shopper does.** Preview renders every shopper on every page with the real components, scaled down, filterable by page and banner type.
- **Nothing reaches shoppers without review.** Copy checks run while you type; a failing variant can't be approved.

## Changing the system

1. Change `design/tokens.json` (and its usage note), or a component in `src/ds/mavera.css` and its guideline in `design/components/`.
2. Run `npm run build`; the token check must pass.
3. Publish the same `tokens.json`, `tokens.css` and stylesheet to the design system, so both stay identical.
