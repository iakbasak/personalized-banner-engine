# Case study: personalised banners for a cosmetics storefront

> Draft structure. Replace the bracketed notes with your own words before sharing.

## The problem

Category pages on a cosmetics site show the same hero banner to everyone. A shopper who tried a red lipstick yesterday sees the same banner as someone who has never visited. Yet the store already knows a lot about her moment: what she tried on, what arrived at her door, what is about to run out.

**Goal:** show each shopper a banner that fits their moment, without extra design work per banner, without slowing pages down, and without feeling creepy.

## Key decisions

**1. Cases, not segments.** Instead of "women 25–34 who like lips", the system reacts to moments: tried and didn't buy, order just arrived, running low. Moments explain themselves, which makes the "Why am I seeing this?" panel honest and easy to write.

**2. The product's shade is the banner's colour.** Each banner takes its background, swatch and button colour from the product's shade hex. A single layout then produces hundreds of on-brand variations without a designer touching each one. Contrast is checked in code.

**3. Copy is generated per case × product, not per shopper.** This is cheaper and faster, and every line can be reviewed before it goes live. The model never sees personal data.

**4. Guardrails are product decisions written as code.** No invented discounts, no absolute claims, no "we noticed you looked at this 4 times". They run while the marketer edits, and a failing draft cannot be approved.

**5. Explainability first.** The engine returns a trace for every decision. The same trace powers the internal decision trace, the admin "who gets it" list and the shopper-facing *Why am I seeing this?* popover, which names the signal, its timing and what happens next.

**6. The banner fits the page it's on.** The home page gets a hero slider; a category page gets no slider and no header block, but a vertical banner as the first cell of the grid, and the product in it is left out of the grid so it never appears twice.

**7. One design system, enforced in the build.** Storefront and admin share 241 tokens and 30 documented components. The stylesheet the app loads is the design system's own, and the build fails if it contains a single raw colour, size, weight, duration or angle. Design and code can't drift, because there is nothing to drift.

**8. Copy is a library, not a form.** Every case × product the engine can serve is listed, but only some need a writer: the rest are written by the system from a safe template and marked *Auto*. Live copy can't be changed by typing; a change is a new draft that goes through review, so a writer can't take a banner live by accident.

**9. An admin built around three questions.** *Is it working? Does anything need me? Which case is strong?* Hence a date range that scopes every number, uplift against a holdout rather than raw clicks, a *Too early* label where data is thin, a *Needs attention* list with one action per item, and a Preview table that shows every shopper on every page with the real components.

## What I'd test first

- Uplift per case against a holdout, especially *tried on, didn't buy* compared with *keeps coming back to it*. The second is the one most likely to feel pushy.
- The tone of the shopper-facing explanation: is naming the signal reassuring or unsettling?
- Cooldown lengths: how quickly the same case can come back before it gets ignored.

## How AI was used

[Describe your own workflow here. Suggested points:]

- [How you framed the brief and cases, and what you decided yourself versus delegated]
- [Where AI sped things up: data model, rule engine, tests, the design system and its token check, storefront and admin UI]
- [Where you overrode it: design direction, copy tone, the guardrail list, the overlap between "complete the look" and "routine gap" that the preview matrix exposed]
- [Time spent, compared with what you'd expect from a traditional handoff]

## Limits of the prototype

- Metrics are simulated.
- Shoppers and events are mock data with relative dates.
- Daily figures are simulated from 28-day totals, seeded by date so a day always shows the same numbers.
- The catalogue has 19 products, so a few cases share products across demo shoppers.
