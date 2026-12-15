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
    key: 'post_delivery_complement:eye-liner-ink',
    variants: [
      v('a', 'tr', 'Maskaranın tamamlayıcısı', 'Ink Line Eyeliner, Volume Rise ile aynı derin siyah. Hassas keçe uç, suya dayanıklı.', 'Eyeliner’ı keşfet'),
      v('a', 'en', 'Your mascara’s other half', 'Ink Line Eyeliner matches Volume Rise’s deep black. Precise felt tip, waterproof.', 'Shop the eyeliner'),
      v('b', 'tr', 'Tek çizgiyle tamamla', 'Ink Line Deep Black gün boyu kalıcı. Volume Rise kirpiklerin yanında daha net bir bakış.', 'Eyeliner’ı keşfet'),
      v('b', 'en', 'Finish it with one line', 'Ink Line Deep Black stays put all day, and frames Volume Rise lashes.', 'Shop the eyeliner'),
    ],
  },
  {
    key: 'routine_gap:skin-toner-rose',
    variants: [
      v('a', 'tr', 'Kreminden önceki adım', 'Rose Water Toner cildi nemlendiriciye hazırlar. Alkolsüz, hassas ciltlere uygun.', 'Toniği incele'),
      v('a', 'en', 'The step before your cream', 'Rose Water Toner preps skin for moisturiser. Alcohol-free, suitable for sensitive skin.', 'View the toner'),
      v('b', 'tr', 'Hydra Balance’a bir eş', 'Rose Water Toner ile rutinine ikinci adımı ekle. Alkolsüz formül.', 'Rutine ekle'),
      v('b', 'en', 'A partner for Hydra Balance', 'Add Rose Water Toner as step two of your routine. Alcohol-free formula.', 'Add to routine'),
    ],
  },
  {
    key: 'replenishment:face-found-n120',
    variants: [
      v('a', 'tr', 'N120 tonun azalmış olabilir', 'Second Skin Foundation N120 Light Neutral. Aynı ton, aynı doğal bitiş; aramana gerek yok.', 'Yeniden sipariş ver'),
      v('a', 'en', 'Running low on N120?', 'Second Skin Foundation in N120 Light Neutral. Same shade, same natural finish, no searching.', 'Reorder'),
      v('b', 'tr', 'Tonun hazır', 'Second Skin N120 Light Neutral: orta, katmanlanabilir kapatıcılık. Tek dokunuşla yenile.', 'Yeniden sipariş ver'),
      v('b', 'en', 'Your shade, ready', 'Second Skin N120 Light Neutral: medium, buildable coverage. Restock in one tap.', 'Reorder'),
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
