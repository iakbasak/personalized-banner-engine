import type { Lang, Product } from '../engine/types'

type Text = Record<Lang, string>
const same =
  (...kinds: string[]) =>
  (text: Text) =>
    kinds.map((k) => [k, text] as const)

/** How to use each kind of product. Directions, not claims: what a product promises comes from the catalogue alone. */
const howTo = new Map<string, Text>([
  ...same('lipstick')({
    en: 'Start in the middle of the lips and work outwards. Blot once, then add a second coat for more colour.',
    tr: 'Dudağın ortasından başla, kenarlara doğru sür. Bir kez peçeteyle al, daha yoğun renk için ikinci katı sür.',
  }),
  ...same('lipliner')({
    en: 'Draw along the edge of the lips first, then fill them in lightly so that lipstick has something to hold on to.',
    tr: 'Önce dudak çizgisini çiz, sonra rujun tutunması için içini hafifçe doldur.',
  }),
  ...same('gloss')({ en: 'Wear it alone, or dab a little on the middle of the lips over lipstick.', tr: 'Tek başına kullan veya rujun üzerine, dudağın ortasına biraz dokundur.' }),
  ...same('mascara')({
    en: 'Hold the brush at the roots, wiggle it, then pull up to the tips. Let the first coat dry before the second.',
    tr: 'Fırçayı diplerde hafifçe oynat, sonra uçlara doğru çek. İkinci kattan önce ilkinin kurumasını bekle.',
  }),
  ...same('palette')({ en: 'Put a matte shade in the crease, a shimmer on the lid, and blend where they meet.', tr: 'Mat tonu kıvrıma, ışıltılı tonu kapağa sür, birleştikleri yeri dağıt.' }),
  ...same('foundation')({
    en: 'Start with one pump in the middle of the face and blend outwards. Add more only where you want it.',
    tr: 'Yüzün ortasına bir pompa ile başla, dışa doğru dağıt. Yalnızca istediğin yere ekle.',
  }),
  ...same('concealer')({
    en: 'Dot it where you need it, wait a few seconds, then press it in with a fingertip.',
    tr: 'İhtiyaç duyduğun yere noktalar koy, birkaç saniye bekle, parmak ucuyla bastırarak yedir.',
  }),
  ...same(
    'blush',
    'liquidblush',
    'cheekpalette',
  )({ en: 'Smile, place the colour on the highest part of the cheeks, and blend up towards the temples.', tr: 'Gülümse, rengi yanağın en yüksek yerine koy, şakağa doğru dağıt.' }),
  ...same('primer')({ en: 'Smooth a thin layer over moisturised skin and give it a minute before foundation.', tr: 'Nemlendirilmiş cilde ince bir kat sür, fondötenden önce bir dakika bekle.' }),
  ...same('powder')({
    en: 'Press a little into the forehead, nose and chin with a puff, then brush off what is left.',
    tr: 'Bir pufla alnına, burnuna ve çenene biraz bastır, fazlasını fırçayla al.',
  }),
  ...same('spray')({ en: 'Close your eyes, hold it at arm’s length, and mist twice as the last step.', tr: 'Gözlerini kapat, kol mesafesinde tut, son adım olarak iki kez sık.' }),
])
export const howToUse = (p: Product, lang: Lang) => howTo.get(p.kind)?.[lang]

/** One line that says what the product is for. Like the directions, it promises nothing. */
const headlines = new Map<string, Text>([
  ...same('lipstick')({ en: 'One coat for the day. Two for the night.', tr: 'Gündüz için bir kat. Gece için iki.' }),
  ...same('lipliner')({ en: 'Draw the line, then forget about it.', tr: 'Çizgiyi çek, sonrasını düşünme.' }),
  ...same('gloss')({ en: 'A little light for the lips.', tr: 'Dudaklara biraz ışık.' }),
  ...same('mascara')({ en: 'Lashes first. The rest can wait.', tr: 'Önce kirpikler. Gerisi bekler.' }),
  ...same('palette')({ en: 'One look in the morning, another at night.', tr: 'Sabah başka, gece başka bir görünüm.' }),
  ...same('foundation')({ en: 'Start light. Add only where you like.', tr: 'Hafif başla. Yalnızca istediğin yere ekle.' }),
  ...same('concealer')({ en: 'Only where you want it.', tr: 'Yalnızca istediğin yere.' }),
  ...same('blush', 'liquidblush', 'cheekpalette')({ en: 'Colour, right where you smile.', tr: 'Tam gülümsediğin yere renk.' }),
  ...same('primer')({ en: 'The quiet first step.', tr: 'Sessiz ilk adım.' }),
  ...same('powder')({ en: 'The step that keeps the rest in place.', tr: 'Diğerlerini yerinde tutan adım.' }),
  ...same('spray')({ en: 'The last step, in two sprays.', tr: 'Son adım, iki püskürtme.' }),
])
export const headlineOf = (p: Product, lang: Lang) => headlines.get(p.kind)?.[lang] ?? p.title

const capital = (s: string, lang: Lang) => s.charAt(0).toLocaleUpperCase(lang) + s.slice(1)
/** What the catalogue says about a product, one line each. */
export const claimsOf = (p: Product, lang: Lang) => (lang === 'tr' ? p.claimsTr : p.claims).map((c) => capital(c, lang))

/** Words of the product page, search, bag, account and quiz. */
export const s = {
  shade: { en: 'Shade', tr: 'Ton' },
  shadeByName: { en: 'Shade by name', tr: 'Ada göre ton' },
  soldOut: { en: 'Sold out', tr: 'Tükendi' },
  soldOutText: { en: 'This shade is sold out. The others are here.', tr: 'Bu ton tükendi. Diğerleri burada.' },
  range: { en: 'Comes in {n} shades. Pick yours above and see it on the pack and spread out.', tr: '{n} tonu var. Yukarıdan seç, hem ambalajda hem sürülmüş haliyle gör.' },
  shades: { en: 'shades', tr: 'ton' },
  pictures: { en: 'Pictures', tr: 'Görseller' },
  details: { en: 'Details', tr: 'Özellikler' },
  howTo: { en: 'How to use', tr: 'Nasıl kullanılır' },
  delivery: { en: 'Delivery and returns', tr: 'Teslimat ve iade' },
  deliveryText: { en: 'Arrives in 2 to 4 working days. Unopened products can come back within 30 days.', tr: '2-4 iş gününde gelir. Açılmamış ürünleri 30 gün içinde geri gönderebilirsin.' },
  goesWith: { en: 'Goes well with', tr: 'Yakışanlar' },
  owned: { en: 'Already in your routine', tr: 'Rutininde var' },
  again: { en: 'Reorder', tr: 'Yeniden sipariş ver' },
  search: { en: 'Search products or shades', tr: 'Ürün veya ton ara' },
  popular: { en: 'Best sellers', tr: 'Çok satanlar' },
  noResult: { en: 'Nothing matches. Try a product type, such as mascara, or a shade, such as rose.', tr: 'Uyan ürün yok. Maskara gibi bir ürün tipi veya gül gibi bir ton dene.' },
  close: { en: 'Close search', tr: 'Aramayı kapat' },
  bag: { en: 'Your bag', tr: 'Sepetin' },
  bagEmpty: { en: 'Your bag is empty', tr: 'Sepetin boş' },
  bagEmptyText: { en: 'What you add stays here while you look around.', tr: 'Eklediklerin sen gezerken burada durur.' },
  remove: { en: 'Remove', tr: 'Çıkar' },
  removed: { en: 'is out of your bag', tr: 'sepetinden çıktı' },
  total: { en: 'Total', tr: 'Toplam' },
  noCheckout: { en: 'This is a demo store, so the bag is where it ends.', tr: 'Burası bir demo mağaza, bu yüzden sepette biter.' },
  quantity: { en: 'Quantity', tr: 'Adet' },
  hello: { en: 'Hello', tr: 'Merhaba' },
  orders: { en: 'Your orders', tr: 'Siparişlerin' },
  delivered: { en: 'Delivered', tr: 'Teslim edildi:' },
  noOrders: { en: 'No orders yet. What you buy shows up here, ready to reorder.', tr: 'Henüz sipariş yok. Aldıkların yeniden sipariş vermen için burada görünür.' },
  privacy: { en: 'Your suggestions', tr: 'Önerilerin' },
  privacyOn: {
    en: 'We use your orders and the shades you tried on to choose what you see first. Nothing else, and never on other sites.',
    tr: 'İlk gördüklerini seçmek için siparişlerini ve denediğin tonları kullanıyoruz. Başka hiçbir şeyi değil, başka sitelerde de asla.',
  },
  privacyOff: { en: 'Suggestions are off. You see the same store as everyone.', tr: 'Öneriler kapalı. Herkesle aynı mağazayı görüyorsun.' },
  privacyGuest: { en: 'You are visiting as a guest, so the store is the same for you as for everyone.', tr: 'Misafir olarak geziyorsun, mağaza sana da herkese olduğu gibi görünüyor.' },
  question: { en: 'Question', tr: 'Soru' },
  of: { en: 'of', tr: '/' },
  back: { en: 'Back', tr: 'Geri' },
  result: { en: 'These are yours', tr: 'Bunlar senin' },
  restart: { en: 'Start again', tr: 'Baştan başla' },
  youSaid: { en: 'You said', tr: 'Yanıtların' },
} satisfies Record<string, Text>
