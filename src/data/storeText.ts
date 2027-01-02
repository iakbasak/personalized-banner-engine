/** Every word of the store that is not product data or banner copy, in both languages. */
export const t = {
  why: { tr: 'Bunu neden görüyorum?', en: 'Why am I seeing this?' },
  generic: { tr: 'Bu banner herkese gösterilen genel içerik.', en: 'This banner is the same for everyone.' },
  off: {
    tr: 'Kişiselleştirilmiş içerik kapalı. Herkese gösterilen banner’ı görüyorsun.',
    en: 'Personalised content is off. You see the same banner as everyone.',
  },
  turnOff: { tr: 'Kişiselleştirmeyi kapat', en: 'Turn off personalisation' },
  turnOn: { tr: 'Kişiselleştirmeyi aç', en: 'Turn on personalisation' },
  picked: { tr: 'Senin için', en: 'Picked for you' },
  best: { tr: 'Çok satanlar', en: 'Best sellers' },
  tryOnTab: { tr: 'Sanal denenebilir', en: 'Try on at home' },
  shopAll: { tr: 'Tüm ürünler', en: 'Shop all products' },
  home: { tr: 'Anasayfa', en: 'Home' },
  filter: { tr: 'Filtrele', en: 'Filter' },
  sortBy: { tr: 'Sırala:', en: 'Sort by:' },
  featured: { tr: 'Öne çıkanlar', en: 'Featured' },
  priceUp: { tr: 'Fiyat, artan', en: 'Price, low to high' },
  priceDown: { tr: 'Fiyat, azalan', en: 'Price, high to low' },
  count: { tr: 'ürün', en: 'products' },
  countOne: { tr: 'ürün', en: 'product' },
  clear: { tr: 'Temizle', en: 'Clear' },
  type: { tr: 'Ürün tipi', en: 'Product type' },
  addToBag: { tr: 'Sepete ekle', en: 'Add to bag' },
  inBag: { tr: 'sepetinde', en: 'is in your bag' },
  manyInBag: { tr: 'ürün sepetinde', en: 'products are in your bag' },
  clearFilters: { tr: 'Filtreleri temizle', en: 'Clear filters' },
  noMatch: { tr: 'Bu filtreye uyan ürün yok. Başka bir ürün tipi dene.', en: 'Nothing matches this filter. Try another product type.' },
  setEyebrow: { tr: 'Rutini tamamla', en: 'Shop the routine' },
  setTitle: { tr: 'Üç adımda gün boyu kalan baz', en: 'Build a base that lasts in three steps' },
  owned: { tr: 'Rutininde var', en: 'Already in your routine' },
  addAll: { tr: 'Hepsini sepete ekle', en: 'Add all to bag' },
  addMissing: { tr: 'Eksikleri sepete ekle', en: 'Add the missing steps' },
  quizEyebrow: { tr: 'Dört soruluk ton testi', en: 'A quick four-question shade quiz' },
  quizTitle: { tr: 'Hangi ton senin?', en: 'Which shade is yours?' },
  quizBody: {
    tr: 'Dört kısa soruyu tek tek yanıtla, istediğin an geri dön. Sonunda sana uyan tonları gör.',
    en: 'Answer four short questions, one at a time, and go back whenever you like. Then see the shades that match you.',
  },
  quizCta: { tr: 'Testi başlat', en: 'Take the quiz' },
  shop: { tr: 'Mağaza', en: 'Shop' },
  newIn: { tr: 'Yeni gelenler', en: 'New arrivals' },
  routines: { tr: 'Rutinler', en: 'Routines' },
  makeup: { tr: 'Makyaj', en: 'Makeup' },
  skincare: { tr: 'Hazırlık & sabitleme', en: 'Prep & set' },
  shopAllShort: { tr: 'Tümünü gör', en: 'Shop all' },
  trending: { tr: 'Bu hafta öne çıkanlar', en: 'Trending this week' },
  prev: { tr: 'Önceki', en: 'Previous' },
  next: { tr: 'Sonraki', en: 'Next' },
  footer: { tr: 'Mavera kurgusal bir markadır. Bu sayfa bir portföy demosudur.', en: 'Mavera is a fictional brand. This page is a portfolio demo.' },
}

/** What a shopper calls each kind of product. */
export const kindLabel: Record<string, { tr: string; en: string }> = {
  lipstick: { tr: 'Ruj', en: 'Lipstick' },
  lipliner: { tr: 'Dudak kalemi', en: 'Lip liner' },
  gloss: { tr: 'Dudak parlatıcısı', en: 'Lip gloss' },
  mascara: { tr: 'Maskara', en: 'Mascara' },
  eyeliner: { tr: 'Eyeliner', en: 'Eyeliner' },
  pencil: { tr: 'Göz kalemi', en: 'Eye pencil' },
  palette: { tr: 'Far paleti', en: 'Eyeshadow palette' },
  foundation: { tr: 'Fondöten', en: 'Foundation' },
  concealer: { tr: 'Kapatıcı', en: 'Concealer' },
  blush: { tr: 'Allık', en: 'Blush' },
  cleanser: { tr: 'Temizleyici', en: 'Cleanser' },
  toner: { tr: 'Tonik', en: 'Toner' },
  serum: { tr: 'Serum', en: 'Serum' },
  cream: { tr: 'Krem', en: 'Moisturiser' },
  primer: { tr: 'Makyaj bazı', en: 'Primer' },
  powder: { tr: 'Pudra', en: 'Powder' },
  spray: { tr: 'Sabitleyici sprey', en: 'Setting spray' },
  liquidblush: { tr: 'Likit allık', en: 'Liquid blush' },
  cheekpalette: { tr: 'Yanak paleti', en: 'Cheek palette' },
}

/** A price as every store part writes it: $24. */
export const usd = (n: number) => `$${n}`

/** Whether a banner's button promises the bag. The others ("View product") lead to a product page, which this demo doesn't have. */
const BUYS = new Set(['Add to bag', 'Reorder', 'Sepete ekle', 'Yeniden sipariş ver'])
export const buys = (cta: string) => BUYS.has(cta.trim())
