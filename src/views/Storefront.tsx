import { Button } from '../components/Button'
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { DecisionTrace } from '../components/DecisionTrace'
import { WhyPopover } from '../components/WhyPopover'
import { HeroSlider, type Slide } from '../components/HeroSlider'
import { productById, productImage, products } from '../data/catalog'
import { bannerPalette } from '../engine/color'
import type { Lang, PageContext, Product, Shopper } from '../engine/types'
import { useStore } from '../state/useStore'
import { PAGES, pageLabels } from '../state/pages'
import { useBanner } from '../state/useBanner'

const t = {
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
  chooseShade: { tr: 'Ton seç', en: 'Choose shade' },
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

const kindLabel: Record<string, { tr: string; en: string }> = {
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

const BEST_SELLERS = ['lip-velvet-007', 'face-found-n120', 'eye-mascara-vol', 'face-blush-petal', 'eye-palette-dusk', 'lip-gloss-03', 'prep-spray', 'face-blush-dewy', 'lip-velvet-012']
const ROUTINE = ['prep-primer', 'prep-powder', 'prep-spray']

const tl = (n: number) => `$${n}`
/** Sale price with the old price struck through before it. */
function Price({ p, className }: { p: Product; className?: string }) {
  return (
    <span className={`price ${className ?? ''}`}>
      {p.compareAt && <s className="price__was">{tl(p.compareAt)}</s>}
      <span className={p.compareAt ? 'price__now is-sale' : 'price__now'}>{tl(p.price)}</span>
    </span>
  )
}

const Icon = ({ d, size = 20 }: { d: string; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)
const icons = {
  search: 'M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15ZM16 16l5 5',
  user: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM3.5 21c1.2-4 4.6-6 8.5-6s7.3 2 8.5 6',
  bag: 'M5 8h14l-1 13H6L5 8ZM9 8V6a3 3 0 0 1 6 0v2',
  chevron: 'M9 6l6 6-6 6',
}

type Sort = 'featured' | 'up' | 'down'
type HomeTab = 'picked' | 'best' | 'tryon'

export function Storefront() {
  const { shoppers, shopperId, page, go, lang, showTrace, setShowTrace, setConsent } = useStore()
  const shopper = shoppers.find((s) => s.id === shopperId)!
  const { decision, copy, slides } = useBanner(shopper, page)
  const [tryOnOnly, setTryOnOnly] = useState(false)
  const [kind, setKind] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>('featured')
  const [filterOpen, setFilterOpen] = useState(false)
  const [homeTab, setHomeTab] = useState<HomeTab>('picked')
  const [menuOpen, setMenuOpen] = useState(false)
  const [pendingKind, setPendingKind] = useState<string | null>(null)
  const [lastPage, setLastPage] = useState(page)
  if (lastPage !== page) {
    // New category: start from a clean slate (or the product type picked in the menu).
    setLastPage(page)
    setKind(pendingKind)
    setPendingKind(null)
    setTryOnOnly(false)
    setFilterOpen(false)
  }

  const openCategory = (c: PageContext, k: string | null = null) => {
    setMenuOpen(false)
    if (c === page) setKind(k)
    else {
      setPendingKind(k)
      go({ page: c })
    }
  }

  const isCollection = page !== 'home'
  const inPage = isCollection ? products.filter((p) => p.category === page) : products
  let list = inPage.filter((p) => (!tryOnOnly || p.tryOn) && (!kind || p.kind === kind))
  if (sort !== 'featured') list = [...list].sort((a, b) => (sort === 'up' ? a.price - b.price : b.price - a.price))
  const kinds = [...new Map(inPage.map((p) => [p.kind, p] as [string, Product])).values()]

  // Home tabs. "Picked for you" starts from the engine's decision.
  const picked = (() => {
    const m = decision.match
    if (!m) return BEST_SELLERS
    const p = productById.get(m.productId)!
    const ids = [p.id, ...p.complements, ...products.filter((x) => x.category === p.category).map((x) => x.id), ...BEST_SELLERS]
    return [...new Set(ids)].filter((id) => id !== m.anchorProductId)
  })()
  const homeList = (homeTab === 'picked' ? picked : homeTab === 'best' ? BEST_SELLERS : products.filter((p) => p.tryOn).map((p) => p.id)).slice(0, 8).map((id) => productById.get(id)!)

  return (
    <div className="store-layout">
      <div className="store" lang={lang}>
        <header className="store__header" onMouseLeave={() => setMenuOpen(false)}>
          <div className="wrap store__bar">
            <a className="wordmark" href={`#/store/${shopperId}/home`}>
              Mavera
            </a>
            <nav className="store__nav" aria-label="Categories">
              <button className={page === 'home' ? 'is-active' : ''} aria-current={page === 'home' ? 'page' : undefined} onClick={() => openCategory('home')} onMouseEnter={() => setMenuOpen(false)}>
                {pageLabels.home[lang]}
              </button>
              <button
                className={`has-menu ${menuOpen ? 'is-open' : ''}`}
                aria-expanded={menuOpen}
                aria-controls="mega-menu"
                onPointerEnter={(e) => e.pointerType === 'mouse' && setMenuOpen(true)}
                onClick={() => setMenuOpen((v) => !v)}
              >
                {t.shop[lang]}
                <Icon d="M6 9l6 6 6-6" size={14} />
              </button>
              {PAGES.filter((p) => p !== 'home').map((p: PageContext) => (
                <button key={p} className={p === page ? 'is-active' : ''} aria-current={p === page ? 'page' : undefined} onClick={() => openCategory(p)} onMouseEnter={() => setMenuOpen(false)}>
                  {pageLabels[p][lang]}
                </button>
              ))}
              {menuOpen && <MegaMenu lang={lang} onPick={openCategory} onClose={() => setMenuOpen(false)} />}
            </nav>
            <div className="store__icons">
              <button className="icon-btn" aria-label="Search">
                <Icon d={icons.search} />
              </button>
              <button className="icon-btn" aria-label="Account">
                <Icon d={icons.user} />
              </button>
              <button className="icon-btn" aria-label="Bag">
                <Icon d={icons.bag} />
              </button>
            </div>
          </div>
        </header>

        {isCollection && <h1 className="sr-only">{pageLabels[page][lang]}</h1>}

        {!isCollection && (
          <div className="wrap slot">
            <HeroSlider slides={slides} lang={lang} />
            <div className="slot__meta">
              <WhyPopover decision={decision} shopper={shopper} lang={lang} onConsent={(v) => setConsent(shopper.id, v)} />
            </div>
          </div>
        )}

        {isCollection ? (
          <>
            <section className="wrap toolbar">
              <button className={`filter-btn ${filterOpen || tryOnOnly ? 'is-on' : ''}`} aria-expanded={filterOpen} onClick={() => setFilterOpen((v) => !v)}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 7h10M18 7h2M4 17h4M12 17h8M16 4v6M10 14v6" />
                </svg>
                {t.filter[lang]}
              </button>
              {kind && (
                <button className="chip-active" onClick={() => setKind(null)} aria-label={`${t.clear[lang]}: ${kindLabel[kind]?.[lang]}`}>
                  {kindLabel[kind]?.[lang] ?? kind}
                  <Icon d="M6 6l12 12M18 6L6 18" size={14} />
                </button>
              )}
              <div className="toolbar__right">
                <span>
                  {list.length} {(list.length === 1 ? t.countOne : t.count)[lang]}
                </span>
                <label className="sort">
                  {t.sortBy[lang]}
                  <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                    <option value="featured">{t.featured[lang]}</option>
                    <option value="up">{t.priceUp[lang]}</option>
                    <option value="down">{t.priceDown[lang]}</option>
                  </select>
                </label>
              </div>
              {filterOpen && (
                <div className="filter-panel">
                  <div className="filter-panel__types" role="group" aria-label={t.type[lang]}>
                    {kinds.map((p) => (
                      <button key={p.kind} className={kind === p.kind ? 'is-on' : ''} aria-pressed={kind === p.kind} onClick={() => setKind(kind === p.kind ? null : p.kind)}>
                        {kindLabel[p.kind]?.[lang] ?? p.kind}
                      </button>
                    ))}
                  </div>
                  <label>
                    <input type="checkbox" checked={tryOnOnly} onChange={(e) => setTryOnOnly(e.target.checked)} />
                    {t.tryOnTab[lang]}
                  </label>
                  {(tryOnOnly || kind) && (
                    <button
                      className="link"
                      onClick={() => {
                        setTryOnOnly(false)
                        setKind(null)
                      }}
                    >
                      {t.clear[lang]}
                    </button>
                  )}
                </div>
              )}
            </section>
            <ProductGrid
              list={decision.match ? list.filter((p) => p.id !== decision.match!.productId) : list}
              lang={lang}
              promo={
                decision.match ? (
                  <PromoCard
                    slide={slides[0]}
                    lang={lang}
                    why={<WhyPopover decision={decision} shopper={shopper} lang={lang} onConsent={(v) => setConsent(shopper.id, v)} placement="above" align="start" tone="on-colour" />}
                  />
                ) : null
              }
            />
          </>
        ) : (
          <>
            <section className="wrap section-head">
              <div className="tabs" role="tablist">
                {(['picked', 'best', 'tryon'] as HomeTab[]).map((k) => (
                  <button key={k} role="tab" aria-selected={homeTab === k} className={homeTab === k ? 'is-on' : ''} onClick={() => setHomeTab(k)}>
                    {(k === 'picked' ? t.picked : k === 'best' ? t.best : t.tryOnTab)[lang]}
                  </button>
                ))}
              </div>
              <button className="shop-all" onClick={() => go({ page: 'lips' })}>
                {t.shopAll[lang]} <Icon d={icons.chevron} size={16} />
              </button>
            </section>
            <ProductGrid list={homeList} lang={lang} />
            <RoutineBundle shopper={shopper} lang={lang} />
            <QuizPanel lang={lang} />
          </>
        )}

        <footer className="wrap store__footer">
          <span className="wordmark wordmark--small">Mavera</span>
          <p>{t.footer[lang]}</p>
        </footer>
      </div>

      <DecisionTrace shopper={shopper} decision={decision} copy={copy} open={showTrace} onOpenChange={setShowTrace} />
    </div>
  )
}

/** `interactive={false}` renders the same grid with no controls, for admin thumbnails that sit inside a button. */
export function ProductGrid({ list, lang, promo = null, interactive = true }: { list: Product[]; lang: Lang; promo?: ReactNode; interactive?: boolean }) {
  return (
    <ul className="wrap grid">
      {promo && <li className="promo-cell">{promo}</li>}
      {list.map((p) => {
        const siblings = products.filter((x) => x.title === p.title)
        return (
          <li key={p.id} className="card">
            <div className="card__media">
              <img src={productImage(p.id)} alt="" loading="lazy" />
              {interactive && <button className="card__add">{siblings.length > 1 ? t.chooseShade[lang] : t.addToBag[lang]}</button>}
            </div>
            <div className="card__text">
              <p className="card__cat">{kindLabel[p.kind]?.[lang] ?? p.kind}</p>
              <h2 className="card__title">{p.title}</h2>
              <p className="card__price">
                <Price p={p} />
              </p>
              <div className="card__swatches" role="img" aria-label={`${siblings.length > 1 ? 'Shades' : 'Shade'}: ${siblings.map((x) => x.shade.name).join(', ')}`} title={p.shade.name}>
                {siblings
                  .sort((a, b) => Number(b.id === p.id) - Number(a.id === p.id))
                  .map((x) => (
                    <i key={x.id} className={x.id === p.id ? 'is-on' : ''} style={{ background: x.shade.hex }} />
                  ))}
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Shop the routine (BundleSection). Personal touch: steps the shopper already
 * owns are marked and left out of the bag total.
 */
function RoutineBundle({ shopper, lang }: { shopper: Shopper; lang: Lang }) {
  const owned = new Set(shopper.consent ? shopper.orders.flatMap((o) => o.items) : [])
  const items = ROUTINE.map((id) => productById.get(id)!)
  const missing = items.filter((p) => !owned.has(p.id))
  const total = missing.reduce((n, p) => n + p.price, 0)
  const pal = bannerPalette(productById.get('face-blush-petal')!)
  const spots = [
    { left: '24%', top: '30%' },
    { left: '58%', top: '42%' },
    { left: '84%', top: '24%' },
  ]

  return (
    <section className="wrap bundle">
      <div className="bundle__media" style={{ '--bn-deep': pal.deep, '--bn-glow': pal.glow } as CSSProperties}>
        {items.map((p, i) => (
          <img key={p.id} className={`bundle__shot bundle__shot--${i}`} src={productImage(p.id)} alt="" />
        ))}
        {items.map((p, i) => (
          <span key={p.id} className="bundle__spot" style={spots[i]} aria-hidden="true">
            {i + 1}
          </span>
        ))}
      </div>
      <div className="bundle__list">
        <p className="eyebrow">{t.setEyebrow[lang]}</p>
        <h2>{t.setTitle[lang]}</h2>
        <ol>
          {items.map((p, i) => (
            <li key={p.id} className={owned.has(p.id) ? 'is-owned' : ''}>
              <span className="bundle__num">{i + 1}</span>
              <span className="bundle__thumb">
                <img src={productImage(p.id)} alt="" />
              </span>
              <span className="bundle__name">
                {p.title}
                <small>{owned.has(p.id) ? t.owned[lang] : (kindLabel[p.kind]?.[lang] ?? p.kind)}</small>
              </span>
              <Price p={p} className="bundle__price" />
            </li>
          ))}
        </ol>
        <Button variant="storefront" size="large" disabled={!missing.length}>
          {missing.length === items.length ? t.addAll[lang] : t.addMissing[lang]}, {tl(total)}
        </Button>
      </div>
    </section>
  )
}

function QuizPanel({ lang }: { lang: Lang }) {
  const tile = (id: string, cls: string) => {
    const pal = bannerPalette(productById.get(id)!)
    return (
      <span className={`quiz__tile ${cls}`} style={{ '--bn-deep': pal.deep, '--bn-glow': pal.glow } as CSSProperties} aria-hidden="true">
        <img src={productImage(id)} alt="" />
      </span>
    )
  }
  return (
    <section className="wrap">
      <div className="quiz">
        {tile('face-found-n120', 'quiz__tile--a')}
        <div className="quiz__copy">
          <p className="eyebrow">{t.quizEyebrow[lang]}</p>
          <h2>{t.quizTitle[lang]}</h2>
          <p>{t.quizBody[lang]}</p>
          <Button variant="storefront" size="large">
            {t.quizCta[lang]}
          </Button>
        </div>
        {tile('lip-gloss-03', 'quiz__tile--b')}
        {tile('face-concealer-n120', 'quiz__tile--c')}
      </div>
    </section>
  )
}

const MAKEUP_LINKS: { cat: PageContext; k: string }[] = [
  { cat: 'lips', k: 'lipstick' },
  { cat: 'lips', k: 'gloss' },
  { cat: 'eyes', k: 'mascara' },
  { cat: 'eyes', k: 'palette' },
  { cat: 'face', k: 'foundation' },
  { cat: 'face', k: 'blush' },
]
const SKINCARE_KINDS = ['primer', 'powder', 'spray']

/**
 * MegaMenu (Sleek style): big editorial links, two hairline-divided link
 * columns, and a "Trending this week" product strip with a pager.
 * Opens on hover or click of "Shop", closes on mouse-out, Escape or a pick.
 */
function MegaMenu({ lang, onPick, onClose }: { lang: Lang; onPick: (c: PageContext, k?: string | null) => void; onClose: () => void }) {
  const [pageIdx, setPageIdx] = useState(0)
  const pages = Math.ceil(BEST_SELLERS.length / 3)
  const shown = BEST_SELLERS.slice(pageIdx * 3, pageIdx * 3 + 3).map((id) => productById.get(id)!)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="mega" id="mega-menu" role="region" aria-label={t.shop[lang]}>
      <div className="wrap mega__inner">
        <ul className="mega__big">
          <li>
            <button onClick={() => onPick('home')}>{t.newIn[lang]}</button>
          </li>
          <li>
            <button onClick={() => onPick('home')}>{t.best[lang]}</button>
          </li>
          <li>
            <button onClick={() => onPick('lips')}>{t.tryOnTab[lang]}</button>
          </li>
          <li>
            <button onClick={() => onPick('skincare')}>{t.routines[lang]}</button>
          </li>
        </ul>
        <div className="mega__col">
          <h3>{t.makeup[lang]}</h3>
          <ul>
            {MAKEUP_LINKS.map(({ cat, k }) => (
              <li key={k}>
                <button onClick={() => onPick(cat, k)}>{kindLabel[k][lang]}</button>
              </li>
            ))}
            <li>
              <button onClick={() => onPick('lips')}>{t.shopAllShort[lang]}</button>
            </li>
          </ul>
        </div>
        <div className="mega__col">
          <h3>{t.skincare[lang]}</h3>
          <ul>
            {SKINCARE_KINDS.map((k) => (
              <li key={k}>
                <button onClick={() => onPick('skincare', k)}>{kindLabel[k][lang]}</button>
              </li>
            ))}
            <li>
              <button onClick={() => onPick('skincare')}>{t.shopAllShort[lang]}</button>
            </li>
          </ul>
        </div>
        <div className="mega__trend">
          <div className="mega__trend-head">
            <h3>{t.trending[lang]}</h3>
            <div className="mega__pager">
              <button aria-label={t.prev[lang]} onClick={() => setPageIdx((i) => (i - 1 + pages) % pages)}>
                <Icon d="M15 6l-6 6 6 6" size={18} />
              </button>
              <span>
                {pageIdx + 1}/{pages}
              </span>
              <button aria-label={t.next[lang]} onClick={() => setPageIdx((i) => (i + 1) % pages)}>
                <Icon d={icons.chevron} size={18} />
              </button>
            </div>
          </div>
          <ul className="mega__cards">
            {shown.map((p) => (
              <li key={p.id}>
                <button className="mega__card" onClick={() => onPick(p.category, p.kind)}>
                  <span className="mega__media">
                    <img src={productImage(p.id)} alt="" />
                  </span>
                  <span className="mega__text">
                    <small>{kindLabel[p.kind]?.[lang] ?? p.kind}</small>
                    <strong>{p.title}</strong>
                    <Price p={p} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

/**
 * PersonalisedBanner, vertical format: on category pages the personalised
 * banner takes the first cell of the product grid, at the size of a
 * ProductCard, instead of a slider.
 */
/** Slim packshots (lipstick, mascara…) are sized up so they hold the card like the round ones do. */
const TALL = new Set(['lipstick', 'lipliner', 'gloss', 'mascara'])

export function PromoCard({ slide, lang, why, interactive = true }: { slide: Slide; lang: Lang; why: ReactNode; interactive?: boolean }) {
  const m = slide.match!
  const p = productById.get(m.productId)!
  const anchor = m.anchorProductId ? productById.get(m.anchorProductId) : undefined
  const pal = bannerPalette(p)
  const pair = slide.layout === 'pair' && anchor
  return (
    <article className="promo" lang={lang} style={{ '--bn-deep': pal.deep, '--bn-glow': pal.glow } as CSSProperties} aria-label={slide.copy.headline}>
      <span className="promo__tag">{lang === 'tr' ? 'Senin için seçtik' : 'Picked for you'}</span>
      <h2 className="promo__headline">{slide.copy.headline}</h2>
      <div className={`promo__media ${pair ? 'is-pair' : ''} ${TALL.has(p.kind) ? 'is-tall' : ''}`}>
        {pair && <img className="promo__anchor" src={productImage(anchor.id)} alt="" />}
        <img className="promo__product" src={productImage(p.id)} alt={`${p.title} ${p.shade.name}`} />
      </div>
      <p className="promo__price">
        {p.compareAt && <s>{tl(p.compareAt)}</s>}
        <strong>{tl(p.price)}</strong>
      </p>
      <div className="promo__foot">
        {interactive ? (
          <a className="promo__cta" href="#/store" onClick={(e) => e.preventDefault()}>
            {slide.copy.cta}
          </a>
        ) : (
          <span className="promo__cta">{slide.copy.cta}</span>
        )}
        {why}
      </div>
    </article>
  )
}
