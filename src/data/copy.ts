import type { CaseType, CopyEntry, CopyVariant, Lang } from '../engine/types'

/**
 * Copy library. Entries were written by Claude with `scripts/generate-copy.ts`
 * (product facts + case facts in, JSON out), then checked by the guardrails and
 * reviewed in Admin → Copy. Generating ahead of time means no model call on page
 * load: zero latency, predictable cost, and nothing unreviewed reaches shoppers.
 */
const v = (
  id: string,
  lang: Lang,
  headline: string,
  body: string,
  cta: string,
  status: CopyVariant['status'] = 'approved',
  source: CopyVariant['source'] = 'claude',
): CopyVariant => ({ id, lang, headline, body, cta, status, source })

export const copyLibrary: CopyEntry[] = [
  {
    key: 'tried_not_bought:lip-velvet-007',
    variants: [
      v('a', 'tr', '007 Bold Red hâlâ seni bekliyor', 'Kadifemsi mat bitiş, 12 saate kadar kalıcılık. Denediğin ton bir dokunuş uzağında.', 'Sepete ekle'),
      v('a', 'en', '007 Bold Red is still waiting', 'Velvet matte finish, up to 12 hours of wear. The shade you tried is one tap away.', 'Add to bag'),
      v('b', 'tr', 'Kırmızının en cesur hali', 'Velvet Matte 007 Bold Red: tek katta yoğun pigment, kurutmayan formül.', 'Tonu yeniden dene'),
      v('b', 'en', 'Red at its boldest', 'Velvet Matte 007 Bold Red: intense pigment in one coat, non-drying formula.', 'Try the shade again'),
    ],
  },
  {
    key: 'post_delivery_complement:eye-palette-dusk',
    variants: [
      v('a', 'tr', 'Maskaranın tamamlayıcısı', 'Dusk Eyeshadow Palette: dokuz mat ve simli ton, Volume Mascara kirpiklerine çerçeve.', 'Paleti keşfet'),
      v('a', 'en', 'Your mascara’s other half', 'Dusk Eyeshadow Palette: nine matte and shimmer shades to frame Volume Mascara lashes.', 'Shop the palette'),
      v('b', 'tr', 'Bakışı Dusk ile tamamla', 'Tek palette dokuz mat ve simli ton; kolay dağılan, katmanlanabilir renk.', 'Paleti keşfet'),
      v('b', 'en', 'Finish the look with Dusk', 'Nine matte and shimmer shades in one palette. Blendable, buildable colour.', 'Shop the palette'),
    ],
  },
  {
    key: 'routine_gap:prep-spray',
    variants: [
      v('a', 'tr', 'Makyajını sabitle', 'Hydrating Setting Spray: ince, eşit bir sis. Makyajı yerinde tutar.', 'Spreyi incele'),
      v('a', 'en', 'Lock in your base', 'Hydrating Setting Spray: a fine, even mist that keeps make-up in place.', 'View the spray'),
      v('b', 'tr', 'Primer’dan sonraki son adım', 'Hydrating Setting Spray, Face Primer’ın başladığını tamamlar. Nemlendirici, ince sis.', 'Rutine ekle'),
      v('b', 'en', 'The last step after primer', 'Hydrating Setting Spray finishes what Face Primer starts. A hydrating, fine mist.', 'Add to routine'),
    ],
  },
  {
    key: 'replenishment:face-found-n120',
    variants: [
      v('a', 'tr', 'N120 tonun azalmış olabilir', 'Serum Foundation N120 Light Neutral. Aynı ton, aynı doğal bitiş; aramana gerek yok.', 'Yeniden sipariş ver'),
      v('a', 'en', 'Running low on N120?', 'Serum Foundation in N120 Light Neutral. Same shade, same natural finish, no searching.', 'Reorder'),
      v('b', 'tr', 'Tonun hazır', 'Serum Foundation N120: orta, katmanlanabilir kapatıcılık. Tek dokunuşla yenile.', 'Yeniden sipariş ver'),
      v('b', 'en', 'Your shade, ready', 'Serum Foundation N120: medium, buildable coverage. Restock in one tap.', 'Reorder'),
    ],
  },
  {
    key: 'browse_abandon:face-blush-petal',
    variants: [
      v('a', 'tr', 'Petal, yanaklara bahar', 'Soft Cheek Blush: ipeksi pudra doku, katmanlanabilir renk.', 'Allığı incele'),
      v('a', 'en', 'Petal, spring for your cheeks', 'Soft Cheek Blush: silky powder texture, buildable colour.', 'View the blush'),
      // A hand-written draft kept as a review example: it fails the guardrails and stays out of the storefront.
      v('c', 'tr', 'Sepetinde unuttuğun allık %20 indirimde!', '4 kez baktığın Petal seni bekliyor, kaçırma.', 'Hemen al', 'pending', 'human'),
    ],
  },
]

/**
 * Template fallback, used when the engine matches a product that has no
 * reviewed copy yet (e.g. after an admin edits a rule). Deterministic, safe,
 * a little plain — which is the point.
 */
export const templates: Record<CaseType, Record<Lang, { headline: string; body: string; cta: string }>> = {
  tried_not_bought: {
    tr: { headline: '{shade} seni bekliyor', body: '{title}: {claim}.', cta: 'Ürünü incele' },
    en: { headline: '{shade} is waiting for you', body: '{title}: {claim}.', cta: 'View product' },
  },
  post_delivery_complement: {
    tr: { headline: '{anchor} ile eşleşir', body: '{title} {shade}: {claim}.', cta: 'Ürünü incele' },
    en: { headline: 'Pairs with your {anchor}', body: '{title} {shade}: {claim}.', cta: 'View product' },
  },
  routine_gap: {
    tr: { headline: 'Rutininde bir adım: {shade}', body: '{title}: {claim}.', cta: 'Ürünü incele' },
    en: { headline: 'Next step: {shade}', body: '{title}: {claim}.', cta: 'View product' },
  },
  replenishment: {
    tr: { headline: '{shade} yenileme zamanı', body: '{title}: {claim}.', cta: 'Yeniden sipariş ver' },
    en: { headline: 'Time to restock {shade}', body: '{title}: {claim}.', cta: 'Reorder' },
  },
  browse_abandon: {
    tr: { headline: '{title}', body: '{shade}: {claim}.', cta: 'Ürünü incele' },
    en: { headline: '{title}', body: '{shade}: {claim}.', cta: 'View product' },
  },
}

export const editorial = {
  tr: {
    headline: 'Velvet Matte koleksiyonu',
    body: 'Yirmi dört ton, tek bir kadifemsi bitiş. Kendi kırmızını bul.',
    cta: 'Koleksiyonu gör',
  },
  en: {
    headline: 'The Velvet Matte collection',
    body: 'Twenty-four shades, one velvet finish. Find your red.',
    cta: 'See the collection',
  },
}

/** Second editorial slide, used to fill the hero slider. */
export const editorialRoutine = {
  tr: {
    headline: 'Gün boyu kalan bir baz',
    body: 'Hazırla, sabitle, tazele. Makyajını yerinde tutan üç adım.',
    cta: 'Rutini keşfet',
  },
  en: {
    headline: 'A base that lasts all day',
    body: 'Prime, set, refresh. Three steps that keep your make-up in place.',
    cta: 'Explore the routine',
  },
}
