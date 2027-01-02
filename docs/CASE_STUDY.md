# Case study: personalised banners for a cosmetics storefront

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

**7. One design system, enforced in the build.** Storefront and admin share 248 tokens and 33 documented components. The stylesheet the app loads is the design system's own, and the build fails if it contains a single raw colour, size, weight, duration or angle. Design and code can't drift, because there is nothing to drift.

**8. Copy is a library, not a form.** Every case × product the engine can serve is listed, but only some need a writer: the rest are written by the system from a safe template and marked *Auto*. Live copy can't be changed by typing; a change is a new draft that goes through review, so a writer can't take a banner live by accident.

**9. An admin built around three questions.** *Is it working? Does anything need me? Which case is strong?* Hence a date range that scopes every number, uplift against a holdout rather than raw clicks, a *Too early* label where data is thin, a *Needs attention* list with one action per item, and a Preview table that shows every shopper on every page with the real components.

## What I'd test first

- Uplift per case against a holdout, especially *tried on, didn't buy* compared with *keeps coming back to it*. The second is the one most likely to feel pushy.
- The tone of the shopper-facing explanation: is naming the signal reassuring or unsettling?
- Cooldown lengths: how quickly the same case can come back before it gets ignored.

## How AI was used

I worked with Claude as a hands-on engineering partner. I owned the product direction, the UX rules and the final QA; Claude wrote the implementation, the scaffolding and the automated checks. Nothing went into the repo before I had reviewed the actual screen and how it behaved.

### What I decided myself

- **The problem and the rules.** The concept came from real merchandising bottlenecks on a Shopify cosmetics storefront. Instead of static segment banners, I built the engine around behavioural moments (tried on, delivered, running low) and defined the five cases, their priority order and their trigger windows.
- **Visual direction and transparency.** I shaped the storefront to feel calm and conversion-focused, created a fictional brand so the project could stay public, and separated where explanations live: the decision trace for the internal team, *Why am I seeing this?* for the shopper.
- **Safety and data integrity.** I set hard boundaries early and held them throughout: no generated copy goes live without human review, live copy can't be overwritten by accident, personal shopper data never reaches the model, and a case with low volume shows *Too early* instead of a misleading uplift.
- **The design system as a contract.** My rule was simple: every visual change starts in the design system, and no raw colour, spacing or size gets into the CSS. That made the token check a build requirement, not a nice-to-have.
- **A design system written for people and for AI.** I designed Mavera so a model could build from it without guessing. Every token has a usage note that says where it belongs and, for text colours, its contrast; every component has a guideline with its parts, tokens, states and don'ts; and the token check doesn't just fail, it says what to do instead. With the rule that every change starts in the design system, Claude wrote the guideline before the code, and because the documentation previews use the app's own stylesheet, what it built couldn't drift from what was documented.

### Where AI sped up the work

- **Engine and data:** the mock catalogue, the rule engine and its tests.
- **Design system scaffolding:** turning decisions into 248 documented tokens, 33 component guidelines with live previews, and the scripts that keep the documentation and the code in sync.
- **UI in code:** the storefront and four admin views, including the decision trace, the preview matrix and the copy library, built as working software instead of static mockups.
- **Drafting and auditing:** first drafts of banner copy per case × product within the guardrails, and checks I'd normally do by hand: contrast ratios, overflow at 390px, unused tokens and screen-reader markup.

### Where I pushed back

- **From a form to a workflow.** The first copy editor was a form: writers could edit live copy directly, and nothing showed which banners needed review. I turned it into a library of every banner the engine can serve, tagged *Review*, *Live* or *Auto*. Live copy became read-only, edits became drafts, and the live banner in both languages sits at the top, so you see what you're changing.
- **Designing for real scale.** With 58 copy sets the page ran 4,000px long and stopped being usable. I asked for search, a status filter and a list that scrolls in its own column, so merchandisers keep their place.
- **Component consistency.** I caught the same control behaving differently across admin views and set a strict rule: one shared component, documented once, used everywhere.
- **Fixing mobile at the root.** When the admin broke on phones, we fixed the layout rules in the design system instead of patching page by page.

### What this changed

In total the first version took **three days** of focused building, on top of a concept I had already explored at work. In a traditional design, handoff, front-end and back-end cycle, reaching a working prototype with a token-enforced design system and realistic data would take several weeks across several roles.

After 20+ years in product design and leading teams, the biggest change for me is the feedback loop. When a working prototype is cheap, you spend less time debating static mockups and writing handoff specs, and more time testing real data, edge cases and team decisions. The design system becomes the brief: the better it is written, the less anyone, human or AI, has to guess. That's the way of working I want to bring to the teams I lead.

## Limits of the prototype

- Metrics are simulated.
- Shoppers and events are mock data with relative dates.
- Daily figures are simulated from 28-day totals, seeded by date so a day always shows the same numbers.
- The catalogue has 19 products, so a few cases share products across demo shoppers.
