# Product page

For a page that sells one product. Working example: `src/views/store/ProductPage.tsx`.

1. **SiteHeader**, then straight to the product: no title band. A quiet link above the name leads back to the category.
2. **Pictures, left:** the packshot, a `Smear`, a `Smear` with `close`, and the packshot on its own colour. All of them in the chosen shade. On a phone they are a row to swipe, so that *Add to bag* stays near.
3. **What to decide, right:** name (`h1`), type, price, **ShadePicker**, **Button** with `variant="storefront"` and `size="large"`. It stays in view while the pictures scroll.
4. **What to know, below:** one large sentence beside an **Accordion** on `surface-canvas`.
5. **What goes with it:** `ProductGrid` with four products.

A product in one shade has no ShadePicker and no Smear: two pictures are enough.

**Sold out** is about the shade, not the product: the Button says *Sold out* and is disabled, with the reason under it.

*Already in your routine* shows only with consent, and only for the shade they bought.

**Avoid**

- "You looked at this yesterday": the page never says what it has seen.
- Claims that aren't in the catalogue. Directions say what to do, not what will happen.
- A second main action beside *Add to bag*.
- Badges, ratings or counts that nobody has measured.
