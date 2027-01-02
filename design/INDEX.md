<!-- Generated from design/components/*.md by `npm run index`. Edit those, not this file. -->
# Choose a component

Find the need, open the guideline, then build. If none fits, say what is missing instead of inventing one.

## By component

| Component | Also called | Belongs to | Use it when | Code |
|---|---|---|---|---|
| [Accordion](components/Accordion.md) | collapse, expandable sections, disclosure, FAQ list | storefront | One product has two or more kinds of text that different people look for: details, how to use it, delivery. | `src/components/Accordion.tsx` |
| [ActionMenu](components/ActionMenu.md) | dropdown menu, overflow menu, kebab menu, more menu, context menu | admin | One thing has three or more actions that people need now and then: move, copy, reset. | `src/components/ActionMenu.tsx` |
| [AppBar](components/AppBar.md) | top bar, demo bar | the frame around both faces | You change what the demo frame shows: the view, the shopper or the decision trace chip. | `src/components/AppBar.tsx` |
| [AttentionCallout](components/AttentionCallout.md) | alert list, to-do banner, warning box | admin | At least one thing is blocked or misleading until a person acts. Each item has one clear next step. | `src/blocks/AttentionCallout.tsx` |
| [BundleSection](components/BundleSection.md) | routine, set builder, shop the look | storefront | Products only make sense together, in an order, and the shopper may already own some of them. | `src/components/BundleSection.tsx` |
| [Button](components/Button.md) | CTA, action, primary button, submit | storefront and admin | A person does something: approve, add to bag, review copy, reset. An AttentionCallout, a VariantCard or a form needs an action. Those blocks use this same Button. | `src/components/Button.tsx` |
| [CaseList](components/CaseList.md) | master list, side list, inbox | admin | A person works through many things one at a time and edits the chosen one beside the list. | `src/components/CaseList.tsx` |
| [ChoiceChips](components/ChoiceChips.md) | multi-select chips, filter chips, checkbox group | admin | Any number of a few short options can be on at once: pages, categories. | `src/components/ChoiceChips.tsx` |
| [ConfirmDialog](components/ConfirmDialog.md) | dialog, modal, alert dialog, confirmation, delete prompt | admin and app bar | The next press destroys something for good: a draft is deleted, every change is reset. | `src/components/ConfirmDialog.tsx` |
| [DataTable](components/DataTable.md) | table, grid, report | admin | People compare rows on the same columns, or look for the highest and the lowest. | `src/components/SortTh.tsx`, `src/components/DataTable.tsx`, `src/components/ComparisonBars.tsx` |
| [DecisionTrace](components/DecisionTrace.md) | debug panel, explanation panel | app bar, internal | A colleague needs to see why the engine chose this banner, case by case. | `src/components/DecisionTrace.tsx` |
| [EmptyState](components/EmptyState.md) | blank slate, zero state, no results, no data | storefront and admin | Nothing has been made yet. A search or a filter has no match. Nothing is left to do. | `src/components/EmptyState.tsx` |
| [FilterBar](components/FilterBar.md) | filter row, sort bar, toolbar | storefront | A shopper narrows or sorts a category grid. | `src/components/FilterBar.tsx` |
| [FormField](components/FormField.md) | input, text field, select, switch, number field | admin | A person changes a value: text, a number with a unit, one of many, on or off. | `src/components/FormField.tsx` |
| [LanguageFlag](components/LanguageFlag.md) | flag, language marker | admin | A language is named and people scan for it. | `src/components/Flag.tsx` |
| [LineItem](components/LineItem.md) | cart item, basket row, order line, list item | storefront | A list shows products the shopper put in the bag or has bought. | `src/components/LineItem.tsx` |
| [MegaMenu](components/MegaMenu.md) | dropdown, shop menu, flyout | storefront | The shopper opens Shop in the header. | `src/components/MegaMenu.tsx` |
| [NowPreview](components/NowPreview.md) | live preview, current state | admin | Before editing, people need to see what shoppers get right now, in each language. | `src/components/NowPreview.tsx` |
| [PageHeader](components/PageHeader.md) | title bar, page title, hero of an admin page | admin | Every admin page, once, at the top. | `src/components/PageHeader.tsx`, `src/components/FilterRow.tsx` |
| [Panel](components/Panel.md) | card, section, box, container | admin | One chart or one table answers one question and needs a title. | `src/components/Panel.tsx` |
| [PersonalisedBanner](components/PersonalisedBanner.md) | hero, promo card, slide | storefront | The engine has a case for this shopper on this page, or the home slider needs its editorial slide. | `src/components/Banner.tsx`, `src/components/HeroSlider.tsx`, `src/components/PromoCard.tsx` |
| [PreviewPane](components/PreviewPane.md) | side preview, detail pane | admin | Choosing a row should show what that row looks like to a shopper. | `src/components/Panel.tsx`, `kind="preview"` |
| [PreviewTable](components/PreviewTable.md) | matrix, overview grid | admin | A rule changed and its effect on every shopper and page must be checked in one look. | `src/components/PreviewTable.tsx` |
| [ProductCard](components/ProductCard.md) | product tile, item card | storefront | A product appears in a grid and can be bought. | `src/components/ProductCard.tsx`, `src/components/Price.tsx` |
| [QuizPanel](components/QuizPanel.md) | editorial band, call-to-action section | storefront | One editorial invitation breaks up the home page. One per page. | `src/components/QuizPanel.tsx` |
| [QuizQuestion](components/QuizQuestion.md) | quiz step, wizard step, product finder, questionnaire | storefront | A shopper doesn't know what to choose, and a few easy questions can narrow it down: the shade quiz. | `src/components/QuizQuestion.tsx` |
| [SearchField](components/SearchField.md) | search box, filter input | admin | A list is longer than one screen and people know part of the name. | `src/components/SearchField.tsx` |
| [SearchPanel](components/SearchPanel.md) | search overlay, product search, search bar, autocomplete | storefront | A shopper presses *Search* in the SiteHeader. | `src/components/SearchPanel.tsx` |
| [SectionTabs](components/SectionTabs.md) | tabs, big tabs | storefront | Two or three curated product lists share one place on Home. A store page asks one question with two to four short answers, and the answer changes the grid below. | `src/components/SectionTabs.tsx` |
| [SegmentedControl](components/SegmentedControl.md) | toggle group, tabs, button group, radio group | admin and app bar | Exactly one of two to six short options is on, and the change shows at once. | `src/components/SegmentedControl.tsx` |
| [Select](components/Select.md) | dropdown, combobox, listbox, sort menu, picker | both | A person picks exactly one of three or more named values, and only the chosen one needs to stay in sight: how to sort, which layout, which shade by name. | `src/components/Select.tsx` |
| [ShadePicker](components/ShadePicker.md) | swatch picker, colour picker, variant selector, colour swatches | storefront | A shopper picks the shade of one product, on its page. | `src/components/ShadePicker.tsx`, `src/components/Smear.tsx` |
| [SideNav](components/SideNav.md) | sidebar, left menu | admin and design system site | People move between the admin's pages, or between the pages of the design system. | `src/components/SideNav.tsx` |
| [SiteHeader](components/SiteHeader.md) | navbar, top navigation, store header | storefront | Every store page, once, at the top. | `src/components/SiteHeader.tsx`, `src/components/Icon.tsx` |
| [Skeleton](components/Skeleton.md) | loader, placeholder, loading state, shimmer, spinner | storefront and admin | Content comes from a server and its shape is known: a product grid, table rows, a few lines of text. | `src/components/Skeleton.tsx` |
| [StatCard](components/StatCard.md) | KPI, metric tile, scorecard | admin | One number answers one of the page's main questions and has something to be compared with. | `src/components/StatCard.tsx` |
| [StatusPill](components/StatusPill.md) | badge, tag, label, chip | admin | A thing has a state people scan for: live, waiting, off. A count says how much waits behind a navigation item. | `src/components/StatusPill.tsx` |
| [Toast](components/Toast.md) | snackbar, notification, flash message, confirmation message | storefront and admin | A press worked, and the result is easy to miss: a product is in the bag, copy went offline. A step can be taken back, and Undo is kinder than a question beforehand. | `src/components/Toast.tsx` |
| [Tooltip](components/Tooltip.md) | hint, hover text, title, info tip | storefront and admin | A button has only an icon, and its name should be readable too. A word or a column head raises a small question, such as why *Too early*. | `src/components/Tooltip.tsx` |
| [TrendChart](components/TrendChart.md) | line chart, time series | admin | The question is how a rate moves day by day against its reference. | `src/components/TrendChart.tsx` |
| [VariantCard](components/VariantCard.md) | draft card, copy editor | admin | A piece of copy is written, checked and approved before shoppers see it. | `src/components/VariantCard.tsx` |
| [WhyPopover](components/WhyPopover.md) | info popover, tooltip, explanation | storefront | A banner is personalised. It always comes with one. | `src/components/WhyPopover.tsx` |

## Often confused

| You reached for | But you need | Use |
|---|---|---|
| Accordion | Three lists of products in one place | SectionTabs |
| Accordion | Something everyone must read before they buy | plain text, in sight |
| Accordion | One copy variant that folds | VariantCard |
| ActionMenu | The main action, or only one or two actions | Button, in plain sight |
| ActionMenu | Picking a value | Select, or SelectField in a form |
| ActionMenu | Switching between views | SegmentedControl |
| ActionMenu | Moving between pages | SideNav in admin, MegaMenu in the store |
| ActionMenu | On or off | Switch, part of FormField |
| AppBar | Store navigation | SiteHeader |
| AppBar | Admin navigation | SideNav |
| AppBar | A page's title and filters | PageHeader |
| AttentionCallout | Good news or a confirmation | Toast, or nothing when a changed StatusPill already says it |
| AttentionCallout | One field's error | FormField, which shows the message under the field |
| AttentionCallout | A single row's state | StatusPill in that row |
| BundleSection | Products that stand alone | ProductCard in a grid |
| BundleSection | One suggested product | PersonalisedBanner |
| Button | A menu entry or a link whose label is a place ("Cases", "Lips") | SiteHeader, SideNav or a link |
| Button | Picking exactly one of a few | SegmentedControl |
| Button | Picking any number of many | ChoiceChips |
| Button | The call to action on a banner | `promo__cta` or `slide__cta`, part of PersonalisedBanner |
| Button | Asking before something that can't be undone | ConfirmDialog, which brings its own Buttons |
| Button | Three or more less-used actions on one thing | ActionMenu |
| Button | A list of things that need a person | the AttentionCallout block, which brings its own Buttons |
| CaseList | Comparing things on the same columns | DataTable |
| CaseList | Seeing what a row looks like, not editing it | DataTable with a PreviewPane |
| CaseList | Moving between pages | SideNav |
| ChoiceChips | Exactly one option | SegmentedControl |
| ChoiceChips | One setting that is on or off | the switch in FormField |
| ChoiceChips | A word that only describes | StatusPill |
| ChoiceChips | Filters on a store category page | FilterBar |
| ConfirmDialog | A list of actions to pick from | ActionMenu |
| ConfirmDialog | A step that can be taken back | just do it, and offer Undo in a Toast |
| ConfirmDialog | Saying that something is done | Toast |
| ConfirmDialog | Something a person must fix or decide later | AttentionCallout |
| ConfirmDialog | Explaining a banner to a shopper | WhyPopover |
| ConfirmDialog | A form or a list in front of the page | there is no general dialog in Mavera, on purpose: give it a place on the page |
| DataTable | Working through things one at a time | CaseList |
| DataTable | Change over time | TrendChart |
| DataTable | Saying why there are no rows | its own `empty`, which is an EmptyState |
| DataTable | Three or four headline numbers | StatCard |
| DataTable | Every shopper on every page | PreviewTable |
| DecisionTrace | Explaining a banner to a shopper | WhyPopover |
| DecisionTrace | Who a case reaches | DataTable in Cases |
| EmptyState | Content that is still on its way | Skeleton |
| EmptyState | One cell without a value | `NoValue`, part of DataTable |
| EmptyState | Too few numbers to trust | StatusPill with `status="warning"`: *Too early* |
| EmptyState | Loading failed | a line with `role="alert"`, and a quiet Button to try again |
| FilterBar | Filters on an admin page | the FilterRow in PageHeader |
| FilterBar | One choice a shopper makes first ("Under $20", "For lips") | SectionTabs, not SegmentedControl, which belongs to the admin |
| FilterBar | Switching between three curated lists on Home | SectionTabs |
| FormField | Filtering a list while typing | SearchField |
| FormField | Any number of a few options | ChoiceChips |
| FormField | One of many outside a form, such as how to sort | Select |
| FormField | On or off in a form, or narrowing a list ("Personalised only") | Checkbox, in this same file |
| FormField | Two to six options that change the view, not a value | SegmentedControl |
| FormField | An error that isn't about one field | a line with `role="alert"` beside what failed |
| FormField | Showing a value nobody can change here | plain text, or the read-only field for live copy |
| LanguageFlag | A country, a market or a currency | words |
| LanguageFlag | Switching language | SegmentedControl |
| LineItem | Products to choose from | ProductCard, in a ProductGrid |
| LineItem | The steps of a routine | BundleSection |
| LineItem | Rows of data in admin | DataTable |
| MegaMenu | A short list of actions | ActionMenu, in admin |
| MegaMenu | Moving between admin pages | SideNav |
| MegaMenu | Finding a product by name | SearchPanel |
| NowPreview | What one chosen shopper sees | PreviewPane |
| NowPreview | All shoppers at once | PreviewTable |
| NowPreview | A draft's fields and checks | VariantCard |
| PageHeader | The title of a chart or table | Panel |
| PageHeader | The top of a store page | SiteHeader: category pages have no title band |
| Panel | One number | StatCard |
| Panel | A product | ProductCard |
| Panel | Something a person must act on | AttentionCallout |
| Panel | Grouping everything on a page | nothing: panels never sit inside panels |
| PersonalisedBanner | A product in a grid | ProductCard |
| PersonalisedBanner | An editorial band the engine doesn't choose | QuizPanel |
| PersonalisedBanner | A message about the site, such as delivery | there is no announcement bar in Mavera, on purpose |
| PreviewPane | Editing the chosen thing | CaseList with an editor |
| PreviewPane | What is live for a copy set | NowPreview |
| PreviewPane | Comparing all rows at once | PreviewTable |
| PreviewTable | Comparing numbers | DataTable |
| PreviewTable | One shopper | PreviewPane |
| ProductCard | The product the engine picked | PersonalisedBanner |
| ProductCard | A step in a routine | BundleSection |
| ProductCard | A product in the bag or an order | LineItem |
| ProductCard | Choosing a shade | ShadePicker, on the product's page |
| ProductCard | A chart, a table or a number | Panel or StatCard |
| QuizPanel | A suggestion for this shopper | PersonalisedBanner |
| QuizPanel | Products to buy now | ProductCard in a grid |
| QuizPanel | The questions themselves | QuizQuestion |
| QuizQuestion | To invite people to the quiz | QuizPanel |
| QuizQuestion | One choice among shades they can see | ShadePicker |
| QuizQuestion | Values in an admin form | FormField |
| SearchField | Product search in the store | SearchPanel |
| SearchField | Entering a value that is saved | FormField |
| SearchField | Under about ten rows | nothing: the list is short enough to scan |
| SearchField | Narrowing by a few known states | SegmentedControl |
| SearchPanel | To narrow a list in admin while typing | SearchField |
| SearchPanel | To narrow a category by type or price | FilterBar |
| SearchPanel | To show where things are | MegaMenu |
| SectionTabs | Switching a view or a range in the admin | SegmentedControl |
| SectionTabs | Filtering a category | FilterBar |
| SectionTabs | Long text of one product, opened title by title | Accordion |
| SectionTabs | Going to another page | SiteHeader |
| SegmentedControl | Any number of options | ChoiceChips |
| SegmentedControl | More than six options, or long labels | the select in FormField |
| SegmentedControl | One setting that is on or off | the switch in FormField |
| SegmentedControl | Doing something | Button |
| SegmentedControl | Product lists on Home | SectionTabs |
| Select | A value in an admin form | SelectField, part of FormField: it brings this one with it |
| Select | Two to six options that change the view | SegmentedControl |
| Select | Any number of a few options | ChoiceChips |
| Select | Actions, not values | ActionMenu |
| Select | A shade by its colour | ShadePicker |
| ShadePicker | To show that a product has shades, without choosing | the dots on a ProductCard |
| ShadePicker | One of many things that have no colour | Select |
| ShadePicker | Help with which shade to take | QuizQuestion |
| SideNav | Choosing what to edit on a page | CaseList |
| SideNav | Changing the view of the same data | SegmentedControl |
| SideNav | Store categories | SiteHeader |
| SiteHeader | The demo frame | AppBar |
| SiteHeader | Admin pages | SideNav with PageHeader |
| Skeleton | A Button that is working | the same Button, disabled, with a label that says so: "Drafting…" |
| Skeleton | Nothing to show once it has loaded | EmptyState, through the `empty` prop of DataTable, CaseList or ProductGrid |
| Skeleton | Saying that loading failed | a line with `role="alert"`, and a quiet Button to try again |
| Skeleton | Saying that something is done | Toast |
| StatCard | Change day by day | TrendChart |
| StatCard | The same number for several things | DataTable |
| StatCard | A count of things waiting | StatusPill, or AttentionCallout if it blocks something |
| StatusPill | Something people can press | Button or ChoiceChips: a pill is never interactive |
| StatusPill | Something a person must act on now | AttentionCallout |
| StatusPill | Saying that a press worked | Toast |
| StatusPill | A reason longer than a sentence | a line of text beside it |
| StatusPill | A product on sale | the price in ProductCard: cards carry no badges |
| StatusPill | A category or a series in a chart | plain text, or the chart's own colours |
| Toast | Asking before something that can't be undone | ConfirmDialog |
| Toast | An error | a line with `role="alert"` beside what failed: an error that leaves can't be read |
| Toast | Something that needs a person | AttentionCallout |
| Toast | A state that lasts | StatusPill |
| Toast | Waiting for content | Skeleton |
| Tooltip | Something people must know, on a phone too | a line of text on the page |
| Tooltip | A link, a Button or more than two lines | WhyPopover on the storefront, a line on the page in admin |
| Tooltip | What is wrong with a field | FormField, which shows it under the field |
| Tooltip | The numbers behind a chart | the chart's own tip in TrendChart and ComparisonBars |
| TrendChart | One number for the whole period | StatCard |
| TrendChart | Comparing cases with each other | DataTable with its ComparisonBars |
| TrendChart | More than two series | ask first: the chart is built for two |
| VariantCard | Showing what is live | NowPreview |
| VariantCard | Editing a rule | FormField |
| VariantCard | Choosing which set to open | CaseList |
| WhyPopover | A few words about an icon or a label | Tooltip |
| WhyPopover | Explaining the engine to a colleague | DecisionTrace |
| WhyPopover | Explaining a number in the admin | the hint in Panel or the note in StatCard |
| WhyPopover | A message that must be answered | ConfirmDialog, if it can't be undone |
