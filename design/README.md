# Mavera

Mavera is a fictional Istanbul colour-cosmetics brand, built as the demo storefront for the [Personalised Banner Engine](https://github.com/iakbasak/personalized-banner-engine). The look is clean and product-first: white pages, soft grey wells for packshots, generous rounded corners, one geometric sans set tight, and colour that comes from the products themselves.

Every personalised banner takes its colour from the shade it recommends. The system supplies the frame (type, radii, chips, buttons); the product supplies the colour.

The system has two faces that share one set of tokens: the **storefront** shoppers see, and the **system UI** (the admin and the decision trace) where a merchandiser runs the engine. The storefront is black, white and product colour; the system UI adds one colour of its own, `system` indigo, which never reaches a shopper.

## One source for every value

- Every colour, size, space, radius, weight, duration and angle on these screens is a token in `tokens.json`, read in CSS as `var(--name)`. `tokens.css` is compiled from it; `components/bundle.css` is the component stylesheet and contains no raw values.
- The app uses these same two files. Its build compiles `tokens.json` and then runs a check that fails on any hex colour, colour function, raw length, time, angle, weight, opacity or z-index in the stylesheet. Allowed literals are 0, percentages, `fr`, viewport units, unitless ratios and multipliers, and breakpoints inside `@media` and `@container` conditions.
- Data is not a token: a product's shade, the banner gradient computed from it (`--bn-deep`, `--bn-glow`) and chart geometry come from the catalogue and the numbers.
- Type style classes are prefixed `type-` so they never collide with component classes.

## Content fundamentals

**Voice:** warm, sure of itself, brief. It talks to one person ("you") and uses sensory words instead of hype. In the system UI the voice is plain and exact: say what a number means and what to do about it.

| Do | Don't |
|---|---|
| 007 Bold Red is still waiting | Don't miss out! Only 3 left! |
| Velvet matte finish, up to 12 hours of wear. | The best lipstick ever made. |
| Your mascara's other half | We noticed you bought mascara |
| 1 copy draft waiting for review. Nothing goes live until someone approves it. | Action required! |
| Not enough data yet for Next step in the routine in this range | Insignificant |

- **Sentence case everywhere:** headlines, buttons, badges, navigation, table heads. No tracked capitals, no eyebrows in capitals.
- **Buttons say what happens:** *Add to bag*, *Reorder*, *Review copy*, *Approve*. Never *Submit* or *Learn more*. No arrows appended to labels.
- **Use only real claims:** banner copy may use only claims from the product feed. No invented discounts, no "100%", no "guaranteed". Prices and reductions come from the catalogue, never from copy.
- **Never sound like surveillance:** copy doesn't mention views, carts or counts. The *Why am I seeing this?* popover is the one place that names the signal, and it does so plainly, with timing and what happens next.
- **Names are unique:** no two products share a name. Sibling shades get a name that says how they differ.
- **Prices:** US dollars, whole numbers: `$24`, `$23.0k` for admin totals from $10,000.
- **English** is the interface language. The engine and the approved copy also carry Turkish, with proper dotted capitals (İ) via `lang="tr"`.

## Visual foundations

### Colour

- **Grounds:** `surface` is the page and every card; `surface-muted` holds every packshot (cards, banner media) and is the track of segmented controls; `surface-blush` grounds editorial bands; `surface-canvas` is the admin page behind its cards; `surface-subtle` is a table head.
- **Ink:** `ink` for text, `ink-2` for labels in the admin, `ink-muted` for helper text, `ink-subtle` only at 24px and above or for marks.
- **Dark surfaces:** `surface-inverse` (app bar, primary storefront button, trace chip), `surface-inverse-raised` (open trace), `surface-inverse-hover`; text `on-inverse` and `on-inverse-muted`; rules `line-inverse`; quiet fills `inverse-ghost` and `inverse-ghost-strong`.
- **On colour (banners):** `on-colour-line` for the tag outline, `on-colour-faint` for idle dots, `on-colour-ring` around a hovered button, `on-colour-halo` around routine spots.
- **Brand chrome** stays black and white, with `brand` (Mavera red) as the default banner ground. The only other storefront colour is price: a reduced price as text uses `sale-ink`. Product cards carry no merch badges.
- **System:** `system` for selection, primary admin actions, the personalised chart series and the focus ring (`focus-ring`); `system-strong` on hover; `system-soft` for a selected item; `system-tint` for a Preview cell where a case fired; `system-line` around a selected card; `system-on-inverse` for the accent on dark.
- **Status** words always come with their colour: `positive`/`positive-soft`, `negative`/`negative-soft`, `warning`/`warning-soft`/`warning-line`; `positive-on-inverse` on dark; `attention` only as a dot; `info`/`info-soft` only for **Auto**, copy the system writes itself (a blue pill, or a blue dot in the copy library next to a `positive` dot for Live). Status dots always sit beside a legend or carry the word as their label. Positive and negative also differ by an arrow (▲/▼) or a mark (✓/✕), never by hue alone.
- **Charts:** `chart-primary` (system) for personalised, `chart-reference` dashed for the holdout, `chart-reference-fill` for holdout bars, `chart-grid` for rules. Two series on one axis, named at the line ends.

#### Do

- Pick a colour by what it is for: `ink-muted` for helper text, `line` for a hairline.
- Check a new pair of text and ground in `design/contrast.json`.
- Say a state in words or with a mark as well as in colour.

#### Don't

- Use `system` where a shopper can see it.
- Pick a colour because it looks close.
- Use status colours to tell series or categories apart.

### Type

- DM Sans for everything, Young Serif for the wordmark only. Sizes, line heights, weights and tracking are tokens (`text-*`, `leading-*`, `weight-*`, `tracking-*`), mirrored by the type styles.
- **Storefront:** weight-medium headlines set tight (`type-hero` at `tracking-hero`, `type-section` at `tracking-display`), weight-regular text. No semibold on the storefront.
- **System UI:** `type-ui-title` for the page title, `type-ui-heading` for panels, `type-ui-body` for cells and controls, `type-ui-small` for heads and toolbars, `type-ui-caption` for pills and sub-labels, `type-ui-micro` only in the trace. `type-ui-metric` for KPI values, with tabular figures. All numbers in tables and charts use tabular figures.

#### Do

- Use a type style before you combine a size, a line height and a weight yourself.
- Use tabular figures for every number in a table or a chart.

#### Don't

- Use semibold on the storefront.
- Set anything but the wordmark in Young Serif.
- Set body text in `type-ui-micro`.

### Shape, depth, space

- **Radius:** `radius-lg` on product cards, banners and the open trace; `radius-md` on admin cards, panels and popovers; `radius-sm` on inputs, segmented buttons and tooltips; `radius-xs` on badges and chart bars; `radius-pill` on every button, tag, chip and status pill. Nothing is square-cornered.
- **Depth:** the storefront is flat; only the banner's product chip (`shadow-chip`) and the Add to bag button (`shadow-card-hover`) lift. Admin cards sit on `surface-canvas` with `shadow-raised` (a hairline ring and a 2px soft drop), popovers and dialogs with `shadow-popover`, the menu with `shadow-menu`, the trace with `shadow-trace` and `shadow-trace-chip`. Packshots drop with `shadow-packshot*` inside `drop-shadow()`.
- **Lines:** `stroke-hair` for rules and control borders, `stroke-regular` for underlines and the trace ring, `stroke-bold` for chart lines and the focus ring.
- **Spacing:** a 4px base with half steps (`space-0-5`, `space-1-5`, `space-2-5`, `space-3-5`) for dense controls. Storefront gutter `gutter` (`gutter-sm` under 700px), `space-24` between storefront sections, `space-4` between cards. Admin pages: `space-8` × `space-10` padding, `space-4` between panels, `space-3` between stat cards.
- **Sizes:** controls step `control-xs` 22 → `control-sm` 28 → `control-md` 34 → `control-lg` 40 → `control-xl` 44 → `control-2xl` 56. Icons `icon-sm` (admin, trace) and `icon-md` (header). Fields take the width of their value: `field-number` for a number with its unit, `field-range` for a range.
- **Width:** storefront content is capped at `container`; admin pages at `admin-max` (`admin-max-wide` for the Preview table).

#### Do

- Pick a radius by the kind of thing: `radius-md` for a panel, `radius-pill` for a button.
- Keep to the spacing scale, half steps included.

#### Don't

- Give a product card or a banner a shadow on the storefront.
- Leave a corner square.
- Let anything on a page widen it at 390px.

### Motion and states

- Colour changes over `duration-fast` with `ease-standard`; things appearing (Add to bag, chevrons) over `duration-base`; popovers and the trace enter over `duration-enter` with `ease-out`. The trace chip pulses twice on load, then stops. Everything stops under `prefers-reduced-motion`.
- **Focus:** a `stroke-bold` solid `focus-ring` outline with a `stroke-bold` offset on every interactive element (7.3:1 on surface, 6.8:1 on surface-canvas).
- **Hover** on light surfaces: `surface-muted` fill or ink text; on dark: on-inverse text. **Selected:** `system-soft` with `system` text in the admin (a check mark too on ChoiceChips); a raised surface pill in segmented controls, which allow only one. **Disabled:** `surface-muted` with ink-muted text and the reason beside it. **Off:** `opacity-disabled`; **not the point:** `opacity-faint`.
- **Z order:** `z-raised` < `z-content` < `z-dots` < `z-header` < `z-app-bar` < `z-skip` < `z-popover` < `z-toast` < `z-trace`.

#### Do

- Keep it short: colour over `duration-fast`, panels over `duration-enter`.
- Give every interactive element the same focus ring.

#### Don't

- Animate under `prefers-reduced-motion`.
- Repeat a motion for attention. The trace chip pulses twice, then stops.
- Show a disabled control without the reason beside it.

### Personalised banner colour

The banner is filled with the product's shade, darkened until white text passes 4.8:1, as a radial gradient from `--bn-glow` to `--bn-deep`. Near-black shades such as mascara or liner use the product's mood colour instead. The engine computes this (`bannerPalette()` in the repo), so it is data, not a token; with no product the ground is `brand`.

## Iconography

Line icons on a 24px grid with round caps and joins, drawn in the current text colour: 20px (`icon-md`) at a 1.4px stroke in the store header (search, account, bag, chevron, arrow); 16px (`icon-sm`) at 1.5px in the admin navigation (overview, cases, copy, preview), the Needs attention callout and the StatCard icon tiles (pointer, rising line, eye, bag). No filled or two-tone icons, no emoji. Status marks are text glyphs: ▲ ▼ ✓ ✕. The one exception to line icons is the LanguageFlag: a 20 × 14 flag in its official colours (`flag-*` tokens), used only to mark a language: in NowPreview and on a copy set's language headings. Variants carry a text icon instead (`icon-md`, ink-muted), and SearchField leads with a search icon (`icon-sm`).

### Do

- Draw line icons on a 24px grid, with round caps and joins.
- Let an icon take the text colour around it.
- Give an icon that stands alone a name: an `aria-label` and a Tooltip.

### Don't

- Use filled or two-tone icons, or emoji.
- Use a flag for anything but a language.

## Components

**Storefront**

- **SiteHeader:** wordmark, centred navigation and icons. No announcement bar: the page opens on the header.
- **MegaMenu:** the *Shop* dropdown: big links, Makeup and Prep & set columns, and a trending product strip.
- **PersonalisedBanner:** the engine's banner, as a hero slide on the home page or as a vertical card that opens a category grid.
- **WhyPopover:** *Why am I seeing this?*: the reason, what data is used, and the personalisation switch.
- **SectionTabs:** large tab titles with a *Shop all* link, used on the home page.
- **SearchPanel:** the store's search under the header: a large field, and products while people type.
- **FilterBar:** *Filter* pill with product-type and try-on filters, result count and *Sort by*: the top of every category page.
- **ProductCard:** packshot on `surface-muted`, category, unique name, price (with a reduction when the feed has one) and shade.
- **BundleSection:** *Shop the routine*: a hotspot image beside a numbered product list, with owned steps marked.
- **QuizPanel:** editorial band on `surface-blush` with packshot tiles and a centred call to action.
- **QuizQuestion:** one question of the shade quiz on a page of its own, answered with one press.
- **ShadePicker:** every shade of a product by colour and by name, sold-out ones included, with a **Smear** of the make-up in the chosen shade.
- **Accordion:** the product page's texts, opened one by one.
- **LineItem:** one product in the bag or in an order.
- **Select:** one of many from a list in Mavera's own look, never the browser's. The same on both faces.
- **Button**.
- **Toast:** says that a press worked and leaves by itself, with Undo when the step can be taken back. The same on both faces.
- **Tooltip:** a few words on hover and keyboard focus, for icon buttons and short labels. Dark, on both faces.
- **EmptyState:** why there is nothing, and one quiet step if there is one. No illustrations.
- **Skeleton:** holds the place of products, rows or text while they load. No spinners.
- **Badge:** removed; product cards carry no merch badges, so the component and its colours left the system.
- **CollectionHeader**, **CategoryTile:** retired from category pages; kept in the design system's archive for reference.

**System UI**

- **AppBar:** the demo frame: *View by* switch, shopper picker, decision trace chip.
- **DecisionTrace:** the engine explaining which case won and why, folded as a chip, open as a dark panel with Cases, Shopper and Copy (with the banner's **Auto** image and background).
- **SideNav**, **PageHeader** (with the **FilterRow**), **SegmentedControl** (one of many, dark and light; date-range presets), **ChoiceChips** (any number of many: pages a case shows on, Preview's page filter).
- **ConfirmDialog:** asks before something that can't be undone. The only place where `negative` is a fill.
- **ActionMenu:** three or more less-used actions on one thing, behind a ⋯ button. The main action never hides in it.
- **AttentionCallout**, **StatCard** (with **Delta**), **Panel**, **TrendChart**, **DataTable** (with **ComparisonBars**), **StatusPill**.
- **PreviewTable:** every shopper on every page, filterable by page and banner type.
- **CaseList** (with the case editor), **FormField** (InputGroup with units and stepper, select, range, ChoiceChips, switch, and an error under the field that says how to fix it), **VariantCard** (a collapsible copy variant with its checks and the actions that change its status).
- **NowPreview:** what shoppers see right now for a copy set: the banner itself, English and Turkish side by side on a `surface-muted` panel, each marked **Live** or **Auto** (the system's template). **LanguageFlag:** the flag that marks a language.
- **SearchField:** a text input with a leading search icon, styled as a FormField input; filters a long list as you type, with a live count under it ("9 of 58 copy sets").
- **PreviewPane:** the sticky column beside a selectable DataTable (a **SplitView**) that shows what the selected shopper sees.

## Page layouts

- **Home:** SiteHeader, the hero slider (PersonalisedBanner slides), SectionTabs (*Picked for you* / *Best sellers* / *Try on at home*) with eight ProductCards, BundleSection, QuizPanel, then the footer, `space-24` apart.
- **Category:** SiteHeader, FilterBar, then the product grid (four columns on desktop, two on mobile) whose first cell is the vertical PersonalisedBanner for that category; the product it shows is left out of the grid. No slider, no page title band; the page has a visually hidden `h1`.
- **Product:** SiteHeader, four pictures on the left (the packshot, the make-up spread out, the same from near, the packshot on its own colour), and on the right the name, price, ShadePicker and *Add to bag*, which stay in view while the pictures scroll. On a phone the pictures are a row to swipe. Then a `surface-canvas` band with one large sentence beside an Accordion, and products that go well with it.
- **Bag, account, shade quiz:** SiteHeader, one large `h1`, then LineItems or a QuizQuestion. No decision trace: it explains a banner, and these pages have none.
- **Admin, every page:** AppBar, SideNav, then on `surface-canvas` a PageHeader, the FilterRow, an AttentionCallout when something needs a person, and the content in Panels.
- **Overview:** date range (Last 7 days, Last 28 days, This month, Last 90 days) with the comparison period written out; Needs attention; four StatCards (click-through against holdout, uplift, impressions, revenue); TrendChart; DataTable by case.
- **Cases:** the CaseList runs down the left, each case with its priority as a chip. On the right, aligned on one edge: the case editor (the rule in two compact FormField rows) and under it a SplitView: *Who gets it right now* (shopper, reason, product, date; sortable, filterable, selectable) and a PreviewPane with the selected shopper's banner.
- **Copy:** the copy library (every case × product the engine can serve, filtered by Review, Live and Auto; a review count, a `positive` dot for Live, an `info` dot for Auto, searchable, scrolling inside its column) beside the selected set: a NowPreview, then VariantCards grouped by language, and *Draft a variant with Claude* folded at the bottom. Nobody has to write copy for every set: without reviewed copy the system writes it from the template, and the set says **Auto**.
- **Design system site** (`#/system`): the system documenting itself, one page per foundation and component (`#/system/button`). Three columns on `surface`: a fixed menu (a SearchField that also knows the other names of a component, and a SideNav per group), the page, and *On this page* with the section being read marked. A page has its title, *Copy as Markdown*, a live example, the guideline and, last, *Do and don't*. Under 1180px *On this page* drops out; under 820px the menu folds under one Button. Everything is read from `tokens.json`, this book, the guidelines and DESIGN.md, so it can't fall out of date.
- **Under 820px (phones):** the admin is one column with the navigation as a scrolling row. Every grid track is `minmax(0, 1fr)` so nothing widens the page; SegmentedControls stay on one line and scroll; StatCards stack; editor cards use `space-4` padding; a VariantCard summary keeps the variant, headline and status and drops the source and icon; a master list scrolls within half the screen. Under 700px every table row stands on its own, with the column names as labels, and *Add to bag* stands under each product.
- **Preview:** PreviewTable with Page (ChoiceChips), Banner type (SegmentedControl) and *Personalised only* filters and a live count.

## Assets

`assets/Products` holds the 19 catalogue packshots: Mavera brand photography as transparent PNGs. Each sits on a `surface-muted` well, fitted inside a fixed box with 12 to 16% padding.
