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

**5. Explainability first.** The engine returns a trace for every decision. The same trace powers the internal debug view, the admin "who gets it" list and the shopper-facing explanation.

## What I'd test first

- Uplift per case against a holdout, especially *tried on, didn't buy* compared with *keeps coming back to it*. The second is the one most likely to feel pushy.
- The tone of the shopper-facing explanation: is naming the signal reassuring or unsettling?
- Cooldown lengths: how quickly the same case can come back before it gets ignored.

## How AI was used

[Describe your own workflow here. Suggested points:]

- [How you framed the brief and cases, and what you decided yourself versus delegated]
- [Where AI sped things up: data model, rule engine, tests, product illustrations, admin UI]
- [Where you overrode it: design direction, copy tone, the guardrail list, the overlap between "complete the look" and "routine gap" that the preview matrix exposed]
- [Time spent, compared with what you'd expect from a traditional handoff]

## Limits of the prototype

- Metrics are simulated.
- Shoppers and events are mock data with relative dates.
- Product images are generated SVGs standing in for transparent PNG packshots.
