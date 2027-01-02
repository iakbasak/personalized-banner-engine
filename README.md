# Personalised Banner Engine

[![Test and deploy](https://github.com/iakbasak/personalized-banner-engine/actions/workflows/deploy.yml/badge.svg)](https://github.com/iakbasak/personalized-banner-engine/actions/workflows/deploy.yml)
[![Live demo](https://img.shields.io/badge/demo-live-3b3fd8)](https://iakbasak.github.io/personalized-banner-engine/)
[![Design system](https://img.shields.io/badge/design%20system-251%20tokens-121212)](DESIGN.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-lightgrey)](LICENSE)

**Live demo: [iakbasak.github.io/personalized-banner-engine](https://iakbasak.github.io/personalized-banner-engine/)**

![A shopper switch changes the banner; the decision trace and "Why am I seeing this?" explain it; switching a case off in the admin changes what every shopper sees](docs/demo.gif)

Most e-commerce sites show one hero banner per category. This prototype shows every shopper a banner built for the moment they're in:

- She tried a lipstick in virtual try-on but didn't buy it. On the lips page, that exact shade is waiting for her.
- His mascara order arrived a week ago. He sees the eyeshadow palette that goes with it.
- She bought a foundation six months ago. She's offered the same shade again before it runs out.

A **rule engine** decides the moment, the **product feed** supplies the packshot, price and claims, **Claude** writes the copy, and **guardrails** stop the copy from inventing discounts or sounding like surveillance. Everything on screen is built from one **design system** in which every value is a token.

![Storefront: the home hero picked for Emma, with the decision trace open: five cases in priority order, the winner marked](docs/screenshots/storefront.png)

> Mavera Cosmetics is a fictional brand. All products, shoppers and metrics are made up for this demo.

## Try it

1. Open the [live demo](https://iakbasak.github.io/personalized-banner-engine/).
2. Pick a shopper in the top bar: **Emma, Olivia, Sophia, Emily, Mia, Ava** or **Guest**. Each one is built to trigger a different case, and choosing one opens the category where her suggestion lives.
3. The **decision trace** chip on the right of the top bar says which case won. Click *See why* to open it: every case in priority order, the shopper's history, and the copy with the banner's image and background, both picked automatically.
4. Under a banner, click **Why am I seeing this?** for the shopper-facing explanation and the opt-out.
5. Open **Admin**. Change a rule in **Cases**, then check **Preview** to see every shopper on every page update.
6. Open **Design system** for every token, type style and component, rendered live from the files the app is built from.

## What a shopper sees

| | |
|---|---|
| ![Category page with the vertical banner and the open decision trace](docs/screenshots/storefront-category.png) | ![Why am I seeing this? popover](docs/screenshots/why-popover.png) |
| **Category page:** the first cell of the grid is a vertical banner for that shopper, and its product is left out of the grid beside it. No slider, no header block. | **Why am I seeing this?:** the signal with its timing, what happens next, what data is used, and a switch to turn personalisation off. |

![Product page: pictures in the chosen shade, and a picker with eight shades of which two are sold out](docs/screenshots/product-page.png)

**Product page:** choosing a shade changes the pictures. Two of the eight shades are sold out: they can be seen but not bought. The details stay in view while the pictures scroll.

The home page has the hero slider (the winning case, a runner-up and editorial slides), *Picked for you / Best sellers / Try on at home*, a *Shop the routine* bundle that leaves out the steps you already own, and a shade quiz. The layout follows the Shopify *Sleek* theme's structure and scale, rebuilt from scratch on Mavera's own tokens.

## The cases

| Case | Triggered when | Example banner |
|---|---|---|
| Tried on, didn't buy | Virtual try-on 1–14 days ago and no purchase since | "007 Bold Red is still waiting" |
| Running low | Time since purchase ≥ 90% of the product's typical lifespan | "Running low on N120?" |
| Complete the look | Order delivered 3–21 days ago with a complement the shopper doesn't own | Volume Mascara → Dusk Eyeshadow Palette, "Your mascara's other half" |
| Next step in the routine | Owns one step of the Prep & set routine (primer, powder, spray) but not the next | Face Primer → Hydrating Setting Spray, "Lock in your base" |
| Keeps coming back to it | Viewed the same product 3+ times in 7 days | "Petal, spring for your cheeks" |

The engine checks cases in priority order and stops at the first one that fits the page: a lipstick never takes over the eyes page. A shopper who turned personalisation off (Ava) or has no history yet (Guest) gets the editorial banner. Every parameter can be edited in the admin.

## Admin

Built for a merchandiser who opens it with three questions: *Is it working? Does anything need me? Which case is strong and which is weak?*

![Admin overview](docs/screenshots/admin-overview.png)

- **Overview:** date range (last 7 days, last 28 days, this month, last 90 days) against the previous period; *Needs attention* (copy waiting for review, switched-off cases, too little data); click-through, uplift over a 10% holdout, impressions and revenue, each with its change; a daily chart of personalised against holdout click-through; a sortable table by case that says *Too early* when a case has too little data to read. Metrics are simulated.
- **Preview:** every shopper on every page in one table, rendered with the real components, filterable by page and banner type, with a *Personalised only* switch and a live count.
- **Cases:** priority, windows, cooldown, layout and pages per case in two compact rows; below, *Who gets it right now* (shopper, reason, product, date; sortable and filterable) with the selected shopper's banner beside it.
- **Copy:** the copy library: every case × product the engine can serve, filtered by *Review*, *Live* and *Auto* (written by the system from a safe template), with search to find a product or case; the list scrolls in its own column. Each set opens on its live banner in English and Turkish side by side, then its variants by language, folded until opened. Live copy is read-only: edits become a new draft, and only *Approve and go live* or *Take offline* change what's live. *Draft a variant with Claude* writes new ones (bring your own API key).

| | |
|---|---|
| ![Preview table](docs/screenshots/admin-preview.png) | ![Copy review](docs/screenshots/admin-copy.png) |
| ![Case editor](docs/screenshots/admin-cases.png) | ![Decision trace, Copy tab](docs/screenshots/decision-trace.png) |

## Design system

Storefront and admin share one design system, **Mavera**: 251 tokens (colour, type, spacing, radius, stroke, size, fluid hero measures, shadow, motion, z-index, opacity) and 42 documented components, each a typed React file with its props written into its guideline from the code. The build compiles `design/tokens.json` into CSS variables and then **fails if the stylesheet contains a single raw colour, size, weight, duration or angle**. See it live on the [design system page](https://iakbasak.github.io/personalized-banner-engine/#/system), and read [DESIGN.md](DESIGN.md), the brand book in [design/README.md](design/README.md) and the component guidelines in [design/components](design/components).

![Design system site: a fixed menu, the Button page with its live example, and what is on this page](docs/screenshots/design-system.png)

### Use it with AI

Mavera is written so that an AI agent can build from it without guessing. Open this repository in Claude Code, or point another agent at [AGENTS.md](AGENTS.md), and ask:

- *"Design a page that shows which shoppers opted out."* uses [mavera-design-screen](.claude/skills/mavera-design-screen/SKILL.md)
- *"Review the Cases page against Mavera."* uses [mavera-review-screen](.claude/skills/mavera-review-screen/SKILL.md)
- *"Mavera needs a date picker."* uses [mavera-add-component](.claude/skills/mavera-add-component/SKILL.md)

The agent chooses from [the component index](design/INDEX.md) and [eight recipes](design/recipes/README.md), and `npm run lint:system` stops it when it leaves the system. [How that works](DESIGN.md#made-for-people-and-for-ai).

**Does it help? Measured, not assumed.** Claude Sonnet built four screens with Mavera before and after its components became React files with an index, recipes and checks; 16 runs, scored by a script in a browser:

| | Before | After |
|---|---|---|
| Right component for each need | 48 of 48 | 48 of 48 |
| Pages with content off-screen on a phone | 2 of 8 | **0 of 8** |
| Pages that needed new CSS classes | 2 of 8 | **0 of 8** |
| Lines of markup and CSS written | 1,265 | **804** |

It was no cheaper or faster, and where Mavera had nothing to reuse it didn't help. [The tasks, the scorer, every number and the limits](benchmark/README.md).

An agent that meets Mavera from outside can start at [`llms.txt`](public/llms.txt). Other tools can read the tokens from [`design/mavera.tokens.json`](design/mavera.tokens.json), in the format of the Design Tokens Community Group: 184 of the 241, because the format has no unit for the others, such as container units and angles.

## How it works

```
 product feed ─┐                        ┌─ reviewed copy library ─┐
 (Shopify)     │                        │  (Claude drafts,        │
               ▼                        │   guardrails, review)   │
 shopper  ──► rule engine ──► CaseMatch ┼──────────────────────────┼──► banner
 events        evaluate()      + facts  │  template fallback       │    (colour from
 orders                                 └──────────────────────────┘     the shade)
```

- **`src/engine/evaluate.ts`** is a pure function: `(shopper, page, rules, products) → decision + trace`. Every case leaves a trace entry, which powers the decision trace, the admin's "who gets it" list and the *Why am I seeing this?* text.
- **`src/engine/prompt.ts`** holds the single prompt used both by the build-time generator and by *Draft with Claude*. The model sees product claims and the situation, never the shopper's name or history.
- **`src/engine/guardrails.ts`** enforces length limits and blocks invented offers ("free", "%20 indirim"), absolute claims ("100%", "guaranteed") and surveillance phrasing ("you looked at this 4 times").
- **`src/engine/color.ts`** derives each banner's gradient from the product's shade and darkens it until white text passes 4.8:1.
- **`src/components/Banner.tsx`** sizes the hero in container units, so the same component renders the storefront hero, the mobile layout and the admin thumbnails.
- Prices, reductions and names come from the catalogue (`src/data/catalog.json`); banner copy never mentions them.

### Why the copy is generated ahead of time

Calling a model on every page view adds latency and cost and puts unreviewed text in front of customers. Here, copy is drafted per *case × product* (not per shopper), checked, reviewed and stored. Page loads are instant and free. If no reviewed copy exists yet, a deterministic template is used.

```bash
ANTHROPIC_API_KEY=sk-ant-... npm run copy:generate   # drafts → drafts/copy-drafts.json
```

## Privacy and trust

- Personalisation depends on consent. Ava has it switched off, and any shopper can turn it off from *Why am I seeing this?*.
- Virtual try-on contributes only an event ("tried shade X"). Camera images are never used.
- The copy model never receives personal data.
- Copy may not reveal tracking. *Why am I seeing this?* is the one place that names the signal, plainly.

## Run locally

Requires Node 22 (`.nvmrc`; 20.19 or later also works). No accounts, keys or backend needed.

```bash
git clone https://github.com/iakbasak/personalized-banner-engine.git
cd personalized-banner-engine
nvm use
npm ci
npm run dev          # http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run check` | Lint, formatting, unit tests, token check, type-check and build |
| `npm test` | Unit tests: engine, guardrails, copy, colour and the design system itself (Vitest) |
| `npm run test:e2e` | Storefront and admin flows, axe accessibility scan (WCAG 2.2 A and AA) and overflow check on desktop and a 390px phone (Playwright). Run `npx playwright install chromium` once first |
| `npm run build` | Compiles the tokens, checks them, type-checks and builds to `dist/` |
| `npm run preview` | Serves the production build |
| `npm run lint:tokens` | Fails on any raw colour, size, weight, duration or angle in the stylesheet |
| `npm run lint:system` | Fails on hand-made copies of components, unknown variants, raw values in the React code, incomplete guidelines and broken contrast |
| `npm run tokens` | Compiles `design/tokens.json` into CSS variables and into the shared DTCG format |
| `npm run index` | Rebuilds `design/INDEX.md`, `llms.txt` and the props in the guidelines |
| `npm run format` | Formats the code with Prettier |
| `ANTHROPIC_API_KEY=sk-ant-... npm run copy:generate` | Optional: drafts banner copy with Claude into `drafts/copy-drafts.json` |

The demo keeps edits (rules, copy, consent) in the browser's local storage. Once something changes, *Reset demo* appears in the top bar and puts everything back.

### Project structure

```text
AGENTS.md               where an AI agent starts
.claude/skills/         design a screen, review a screen, add a component
design/                 design system: tokens.json, brand book, guidelines, index, recipes
src/
  ds/                   tokens.css (generated) and mavera.css (component styles, tokens only)
  engine/               rule engine, copy resolution, guardrails, prompt, colour (pure, tested)
  data/                 catalogue, shoppers, rules, copy library, simulated metrics
  state/                store (route, rules, copy, consent) and hooks
  blocks/               ready-made combinations of components
  components/           Mavera's 42 components, one guideline each in design/components/
  views/                storefront, the four admin pages and the design system page
tests/                  design system tests: tokens, compiled CSS, token check, guidelines
e2e/                    Playwright: storefront and admin flows, accessibility, overflow
scripts/                token compiler, token and system checks, index and props generator, copy generator
benchmark/              how well an AI agent builds with Mavera: tasks, scorer, results
docs/                   case study and screenshots
```

Stack: React 19, TypeScript, Vite, Vitest and Playwright with axe, oxlint and Prettier; DM Sans and Young Serif self-hosted. The demo is static and deploys to GitHub Pages through `.github/workflows/deploy.yml`, only after `npm run check` and the end-to-end suite pass.

### What the demo leaves out

There is no checkout: the bag is where it ends, and it empties when the page reloads. The account page shows sample orders. Directions, delivery times and shade names are written for the demo. Packshots in other shades and the pictures of spread-out make-up are drawn by [`scripts/shade-images.py`](scripts/shade-images.py), not photographed. Metrics are simulated.

## Taking it to production on Shopify

1. **Signals:** Shopify customer events (Web Pixels API) and the try-on vendor's events go into a small event store.
2. **Evaluation:** run `evaluate()` server-side (Shopify Function or edge worker) and expose the result as a customer metafield or App Proxy response.
3. **Rendering:** a Theme App Extension block renders the banner in the theme's hero section and as the first cell of collection grids, with the editorial banner as fallback.
4. **Measurement:** keep a holdout per case and report uplift, not raw click-through.

## Process

The concept comes from work on a real Shopify cosmetics storefront and was rebuilt on a fictional brand so it could be public. Design and code were produced in an AI-assisted workflow with Claude: case definitions and data model, rule engine and tests, the design system and its token check, and the storefront and admin UI. See [docs/CASE_STUDY.md](docs/CASE_STUDY.md). To change something, read [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

[MIT](LICENSE). Mavera Cosmetics, its products and its shoppers are fictional.
