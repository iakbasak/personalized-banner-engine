# Changelog

All notable changes to this project. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Measured

- `benchmark/`: four tasks, 16 runs by an AI agent before and after the changes below, a scorer that judges the page in a browser, and every result, including where nothing improved.

### Added

- **ConfirmDialog**, **Toast** and **Skeleton**, and a `danger` variant of Button that only a ConfirmDialog shows. In the benchmark, all four runs of the delete task named the missing dialog. Seven tokens: `negative-strong`, `on-negative`, `scrim`, `dialog-width`, `z-toast`, `duration-pulse`, `delay-skeleton`.
- **Tooltip** and **ActionMenu**, a guideline for **EmptyState**, and errors in FormField: the field checks its own limits, says how to fix the value, and keeps the last good one in use. Three tokens: `menu-width`, `tooltip-max`, `delay-tooltip`.
- In Cases, a case can be moved up or down, with Undo, and reset on its own.
- In Copy, a rejected draft can be deleted, and every change of status can be undone. _Reset demo_ asks first.

### Product page

- Every product has a page: pictures in the chosen shade, a picker with eight shades of which two are sold out, details, and products that go well with it. Cards, the Shop menu and banners lead to it.
- _Search_, _Account_, the bag and the shade quiz work; before, they went nowhere.
- **Select**, **ShadePicker**, **Accordion**, **SearchPanel**, **QuizQuestion** and **LineItem**, and a recipe for a product page. No new tokens.
- _Sort by_ and every select in the admin open in Mavera's own list, not the browser's.

### Design system site

- `#/system` is now a site instead of one long page: a fixed menu with a search, a page for each foundation and each of the components, _On this page_, and links to the previous and next page.
- Every component has a live example; before, 17 had one. Props are shown as a table.
- Every guideline and foundation ends with _Do and don't_, and `npm run lint:system` asks for it. _Copy as Markdown_ copies a page for an AI agent.
- SideNav items can be links.

### Storefront and admin

- _Add to bag_ works, on phones too, and the header counts the bag. A banner button that says _Add to bag_ does it, and the home banner leads to its product's category.
- On a phone every table row stands on its own, with the column names as labels. Before, half the columns were off-screen.
- The home page has an `h1`. _Clear filters_ stands under an empty grid.

### Made for AI

- `AGENTS.md`: one entry point that sends an AI agent to the right skill, recipe, guideline or token.
- Three skills in `.claude/skills/`: design a screen, review a screen, add a component.
- All 30 guidelines now say what else the component is called, when to use it and what to use instead. `design/INDEX.md`, the page an agent chooses from, is generated from them.
- Seven recipes in `design/recipes/`: whole tasks solved with Mavera's components, each running in the demo.

### Design system

- All 30 components are React files with typed props; 16 of them used to be only CSS classes. Their props are written into the guidelines from the code, and a test checks that every example uses components and props that exist.
- `public/llms.txt`, where an agent from outside starts, and `design/mavera.tokens.json`, the tokens in the format of the Design Tokens Community Group.
- The accessibility scan now covers WCAG 2.2 A and AA.
- An action row in the Editor, statuses for experiments, and a phone layout for AttentionCallout: gaps the benchmark showed.
- `CONTRIBUTING.md` and a pull request template.
- Before that, seven components that pages used to draw by hand became React components with fixed variants: Button, StatusPill, SegmentedControl, SearchField, PageHeader, Panel and StatCard. `src/blocks/` starts with AttentionCallout.
- `npm run lint:system`, in `npm run check` and CI: Tokenrails (rebuilt components, unknown variants, raw values), a check for hand-made copies and incomplete guidelines, and a check that recalculates every promised contrast ratio.
- Fixed three usage notes whose contrast ratio was wrong: `ink` (18.7:1), `brand` (6.9:1) and `info` (5.2:1). The colours did not change.
- The view switch in the app bar now tells screen readers which view is selected.

The structure learns from Clerk's Mosaic design system and the skills of [wA11y UI Kit](https://github.com/claudiak/wa11y-ai) (MIT); the text and the checks are Mavera's own.

## [1.0.0] - 2026-12-17

The first release. Built between 15 and 17 December 2026.

### Engine

- Rule engine with five cases checked in priority order, a decision trace for every decision, and consent handling.
- Copy resolution: reviewed copy from the library, otherwise a deterministic template; the editorial banner when no case fits.
- Guardrails for generated copy: length, invented offers, absolute claims, surveillance tone, naming the product.
- Banner colour derived from the product's shade and darkened until white text passes 4.8:1.

### Storefront

- Home with the personalised hero slider, product tabs, a routine bundle and a shade quiz.
- Category pages that open with a vertical personalised banner.
- _Why am I seeing this?_ with the signal, its timing, the data used and an opt-out.

### Admin

- Overview: date range, _Needs attention_, stat cards against a 10% holdout, daily trend, sortable table by case with bar tooltips.
- Preview: every shopper on every page, rendered with the real components.
- Cases: compact rule editor, _Who gets it right now_ with the selected shopper's banner.
- Copy: a library of every case × product, with search, status filter, live EN/TR preview and a review gate.

### Design system

- Mavera: 241 tokens with usage notes, 15 type styles and 30 documented components, mirrored from a Claude Design System.
- Build-time token check that fails on any raw value in the stylesheet.
- A public design system page (`#/system`): every token, type style and component, read live from `tokens.json` and the guidelines.
- Design system tests: usage notes, aliases, compiled CSS in sync, no undefined custom properties, every guideline listed.

### Project

- `npm run check` in CI before every deploy to GitHub Pages; MIT licence, Dependabot, editor and Node version files.
- Tests: 100 unit tests (Vitest) and an end-to-end suite (Playwright) with an axe WCAG 2.1 AA scan of every page on desktop and a 390px phone.

[Unreleased]: https://github.com/iakbasak/personalized-banner-engine/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/iakbasak/personalized-banner-engine/releases/tag/v1.0.0
