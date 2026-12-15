# Personalised Banner Engine

**Live demo: [iakbasak.github.io/personalized-banner-engine](https://iakbasak.github.io/personalized-banner-engine/)**

Most e-commerce sites show one hero banner per category. This prototype shows every shopper a banner built for the moment they're in. Some examples:

- A shopper tried a lipstick in virtual try-on but didn't buy it. When they come back to the lips page, that exact shade is waiting for them.
- A shopper's mascara order arrived a week ago. They see the eyeliner that goes with it.
- A shopper bought a foundation six months ago. They're offered the same shade again before it runs out.

A **rule engine** decides the moment, the **product feed** supplies the packshot and claims, **Claude** writes the copy, and **guardrails** stop the copy from inventing discounts or sounding like surveillance.

![Storefront with a personalised banner and the decision trace](docs/screenshots/storefront.png)

> Mavera Cosmetics is a fictional brand. All products, shoppers and metrics are made up for this demo.

## Try it

1. Open the [live demo](https://iakbasak.github.io/personalized-banner-engine/).
2. Switch between shoppers in the top bar. Each one is built to trigger a different case.
3. Browse the categories. The banner changes with the page, and the **decision trace** on the right shows why.
4. Under the banner, click **Bunu neden görüyorum?** ("Why am I seeing this?") to see the shopper-facing explanation and the opt-out.
5. Open **Admin → Cases** and change a rule, for example raise a cooldown or turn a case off. Then check **Admin → Preview** to see every shopper on every page update.

## The cases

| Case | Triggered when | Banner |
|---|---|---|
| Tried on, didn't buy | Virtual try-on 1–14 days ago and no purchase since | The exact shade, spotlight layout |
| Running low | Time since purchase ≥ 90% of the product's typical lifespan | Same shade, reorder layout |
| Complete the look | Order delivered 3–21 days ago and it has a complement the shopper doesn't own | Owned product and suggestion side by side |
| Next step in the routine | Owns a skincare step but is missing the one before it | Owned product and missing step |
| Keeps coming back to it | Viewed the same product 3+ times in 7 days | Spotlight, with no pressure in the copy |

The engine checks cases in priority order and stops at the first one that fits the page. A lipstick never takes over the eyes page. A shopper who opted out of personalisation, or who has no history yet, gets the editorial banner. Every parameter can be edited in the admin.

## How it works

```
 product feed ─┐                        ┌─ reviewed copy library ─┐
 (Shopify)     │                        │  (Claude drafts,        │
               ▼                        │   guardrails, review)   │
 shopper  ──► rule engine ──► CaseMatch ┼──────────────────────────┼──► banner
 events        evaluate()      + facts  │  template fallback       │    (colour from
 orders                                 └──────────────────────────┘     the shade)
```

- **`src/engine/evaluate.ts`** is a pure function: `(shopper, page, rules, products) → decision + trace`. Every case leaves a trace entry, which is what powers both the decision trace and the "Why am I seeing this?" text.
- **`src/engine/prompt.ts`** holds the single prompt used both by the build-time generator and by the live "Draft with Claude" button. The model sees product claims and the situation, never the shopper's name or history.
- **`src/engine/guardrails.ts`** enforces length limits, blocks invented offers ("%20 indirim", "free"), blocks absolute claims ("100%", "guaranteed") and blocks surveillance phrasing ("you looked at this 4 times"). Only approved variants that pass every check can be served.
- **`src/engine/color.ts`** derives each banner's palette from the product's own shade hex, and darkens the button until its text meets WCAG AA contrast.
- **`src/components/Banner.tsx`** sizes everything with container query units, so the same component renders the storefront hero, the mobile layout and the thumbnails in Admin → Preview.

### Why the copy is generated ahead of time

Calling a model on every page view adds latency, adds cost and puts unreviewed text in front of customers. Here, copy is drafted per *case × product* (not per shopper), checked, reviewed and stored. Page loads are instant and cost nothing. If no reviewed copy exists yet, a deterministic template is used.

```bash
ANTHROPIC_API_KEY=sk-ant-... npm run copy:generate   # drafts → drafts/copy-drafts.json
```

## Admin

| | |
|---|---|
| ![Preview matrix](docs/screenshots/admin-preview.png) | ![Copy review with guardrails](docs/screenshots/admin-copy.png) |
| **Preview:** every shopper on every page, at once | **Copy:** guardrails run live while you edit; failing drafts can't be approved |
| ![Case editor](docs/screenshots/admin-cases.png) | ![Overview](docs/screenshots/admin-overview.png) |
| **Cases:** edit rules and see who they reach right now | **Overview:** uplift against a 10% holdout (simulated data) |

## Privacy and trust

- Personalisation depends on consent. Merve, one of the demo shoppers, has it switched off, and shoppers can turn it off themselves from the banner.
- Virtual try-on contributes only an event ("tried shade X"). Camera images are never used.
- The copy model never receives personal data.
- Copy may not reveal tracking. The "Why am I seeing this?" panel is the one place that names the signal, and it does so plainly.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # engine, guardrail and copy tests
npm run build
```

Stack: React 19, TypeScript, Vite and Vitest. There is no backend: the demo is static and deploys to GitHub Pages through `.github/workflows/deploy.yml`.

## Taking it to production on Shopify

1. **Signals:** Shopify customer events (Web Pixels API) and the try-on vendor's events go into a small event store.
2. **Evaluation:** run `evaluate()` server-side (Shopify Function or edge worker) and expose the result as a customer metafield or App Proxy response.
3. **Rendering:** add a Theme App Extension block that renders the banner in the theme's hero section, with the editorial banner as fallback.
4. **Measurement:** keep a holdout per case and report uplift, not raw click-through.

## Process

The concept comes from work on a real Shopify cosmetics storefront. It was rebuilt on a fictional brand so it could be public. Design and code were produced in an AI-assisted workflow with Claude, from case definitions and data model through to UI and tests. See [docs/CASE_STUDY.md](docs/CASE_STUDY.md).
