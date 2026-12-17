# BundleSection

A three-step routine sold together, with the steps the shopper already owns marked and left out of the total.

- Two columns: a routine image on a product-derived gradient (`--bn-deep`/`--bn-glow` from the shade, as on banners) with numbered `bundle__spot` markers, and the numbered list.
- Title `text-7xl`/`leading-7xl` (`text-6xl` on mobile), tracking-display.
- Each step: number circle (control-lg, `line` ring), thumbnail (`thumb-md` on `surface-muted`, `radius-md`), name `text-xl`, kind or *Already in your routine* (`positive`, weight-medium), price `text-lg`.
- An owned step's price is struck through in ink-muted; the button total counts only missing steps: "Add the missing steps, $46".
