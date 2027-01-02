# PersonalisedBanner

The banner the engine chooses for one shopper on one page: a hero slide on Home, a vertical card as the first cell of a category grid. Both are built from one product and the copy approved for it.

**Also called:** hero, promo card, slide
**Belongs to:** storefront

## Use it when

- The engine has a case for this shopper on this page, or the home slider needs its editorial slide.

## Use something else

| When you need | Use |
|---|---|
| A product in a grid | ProductCard |
| An editorial band the engine doesn't choose | QuizPanel |
| A message about the site, such as delivery | there is no announcement bar in Mavera, on purpose |

## In code

```tsx
<HeroSlider slides={slides} lang="en" store="#/store/emma" onAdd={addToBag} />
<PromoCard slide={slide} lang="en" why={<WhyPopover … />} />
<Banner match={match} layout="hero" copy={copy} lang="en" />
```

HeroSlider on Home, PromoCard first in a category grid (`promo` on ProductGrid). In the admin, a Banner without `store` and a PromoCard without `why` are pictures: nothing in them can be pressed.

On Home the links open the product's page, and so does *View product* on a category page. A button whose words promise the bag (*Add to bag*, *Reorder*) adds the product through `onAdd`, on both banners.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
Banner
  match: CaseMatch | null
  layout: BannerLayout | null
  copy: ResolvedCopy
  lang: Lang
  editorial?: Editorial // Which editorial slide to draw when there is no match.
  store?: string // The shopper's store address, such as #/store/emma: the links open the product's page. Without it the banner is a picture of itself.
  onAdd?: (productId: string) => void // Called when the button's words promise the bag: Add to bag, Reorder.

HeroSlider
  slides: Slide[]
  lang: Lang
  store: string // See Banner.
  onAdd?: (productId: string) => void // See Banner.

Slide
  key: string
  match: CaseMatch | null
  layout: BannerLayout | null
  copy: ResolvedCopy
  editorial?: Editorial

PromoCard
  slide: Slide
  lang: Lang
  why?: ReactNode // The WhyPopover. Without it the card is a picture of itself, for the admin: nothing in it can be pressed.
  onAdd?: () => void // Called when the button's words promise the bag: Add to bag, Reorder.
  href?: string // The product's page, for a button that says View product.
```
<!-- /Props -->

## Hero slide (Home)

- **Slider:** a native horizontal scroller with one snap point per slide, moved by swipe, dots or arrow keys; no autoplay. Slide 1 is the winning case, a runner-up case that also fits the page is slide 2, editorial slides fill the rest up to three. Dots are `space-2` round in a `space-6` target (WCAG 2.2 asks for 24px), the active one stretches to `control-md` over `duration-slow`.
- **Fixed zones, so nothing collides at any width.** Ratio `hero-ratio`. Copy in the left 42%, vertically centred, inset `slide-inset`. The packshot stays inside the right half above the chip. The product chip is pinned bottom-right (`slide-chip-inset`), the dots bottom-left. Below 640px of slider width the slide stacks: copy, packshot, full-width chip (`slide-m-*` tokens).
- **Every measure is a `fluid` token in container units** (`slide-headline` 4.8cqi, `slide-tag-text`, `slide-cta-*`, `slide-chip-*`), so a slide and its admin thumbnail keep exactly the same proportions.
- **Headline:** `slide-headline`, `leading-tight`, weight-medium, `tracking-hero`; at most 42 characters, written by Claude and approved in review. No body line on the banner: the headline and the chip carry it.
- **Chip:** `surface` pill with `shadow-chip`, a round `surface-muted` thumbnail, the product name and a second line (shade and price, or the owned product in a pair), and a round `surface-inverse` arrow.
- **Tag and button:** the tag is outlined in `on-colour-line`; the white button turns `surface-inverse` with an `on-colour-ring` on hover and focus.
- **Why am I seeing this?:** a `text-xs` ink-muted link under the slider that opens the WhyPopover.

## Vertical banner (category pages)

- The first cell of the grid, sized like a ProductCard (two columns wide on mobile). The product it shows is left out of the grid beside it, so it never appears twice.
- `radius-lg`, `space-5` padding. Top to bottom: tag, headline (`text-6xl`/`leading-6xl`, weight-medium, `tracking-display`), packshot, price, then a footer with the `control-lg` button and a `text-2xs` *Why am I seeing this?* link (on-inverse at `opacity-soft`) that opens the WhyPopover above the card.
- **Packshot:** tilted `tilt-promo`, oversized and pushed right so it bleeds off the card's right edge (clipped there only), rising behind the headline, which always stays on top. Slim products (lipstick, liner, gloss, mascara) are sized up further so they carry the card like round compacts. Dropped with `shadow-packshot-lg`. In a pair the anchor product leans the other way (`tilt-anchor`).
- **Price:** left-aligned above the button, `text-2xl`. When the price feed has a reduction the old price comes first, struck through at `text-ui` and `opacity-dim`: ~~$12~~ $10. Copy never mentions price or discounts.
- No slider on category pages, and no header block above the grid.

## Colour

- The ground is data, not a token: `--bn-deep` and `--bn-glow` come from the product's shade, darkened until on-inverse text passes 4.8:1, and drawn as a radial gradient. With no product the ground is `brand`.
- The decision trace shows this ground and the packshot as the two **Auto** assets of a banner.

## Copy rules

- Name the product or the shade. No invented offers, no absolute claims, no surveillance tone ("we saw you"). Copy that fails a check cannot be approved.
- Tone: a friend who remembers, not a shop that watches. "007 Bold Red is still waiting", "Your mascara's other half", "Running low on N120?".

## Do and don't

### Do

- Name the product or the shade in the headline.
- Take the colour from the product's shade.
- Bring a WhyPopover with every personalised banner.

### Don't

- Promise a discount or a result that isn't in the product feed.
- Sound like surveillance: *We saw you looking at this*.
- Show the same product again in the grid beside it.
