import { useEffect, useRef, useState } from 'react'
import { Button } from '../components/Button'
import { BundleSection } from '../components/BundleSection'
import { DecisionTrace } from '../components/DecisionTrace'
import { FilterBar } from '../components/FilterBar'
import { HeroSlider } from '../components/HeroSlider'
import { ProductGrid } from '../components/ProductCard'
import { PromoCard } from '../components/PromoCard'
import { QuizPanel } from '../components/QuizPanel'
import { SectionTabs } from '../components/SectionTabs'
import { SiteHeader } from '../components/SiteHeader'
import { useToast } from '../components/useToast'
import { WhyPopover } from '../components/WhyPopover'
import { BEST_SELLERS, productById, products } from '../data/catalog'
import { filterProducts, noFilter, type ProductFilter } from '../data/productFilter'
import { s } from '../data/productText'
import { fromBag } from '../data/shades'
import { t } from '../data/storeText'
import type { Decision, Lang, PageContext, Shopper } from '../engine/types'
import type { Slide } from '../components/HeroSlider'
import { AccountPage } from './store/AccountPage'
import { BagPage } from './store/BagPage'
import { ProductPage } from './store/ProductPage'
import { QuizPage } from './store/QuizPage'
import { useStore } from '../state/useStore'
import { pageLabels } from '../state/pages'
import { useBanner } from '../state/useBanner'

export function Storefront() {
  const { shoppers, shopperId, page, sub, go, lang, bag, addToBag, removeFromBag, setConsent, showTrace, setShowTrace } = useStore()
  const shopper = shoppers.find((s) => s.id === shopperId)!
  const { decision, copy, slides } = useBanner(shopper, page)
  // The product type picked in the Shop menu, kept until its category opens.
  const [opening, setOpening] = useState<{ page: PageContext; kind: string | null; n: number }>({ page, kind: null, n: 0 })
  const toast = useToast()

  const open = (next: PageContext, kind: string | null = null) => {
    setOpening((o) => ({ page: next, kind, n: o.n + 1 }))
    go({ page: next })
  }
  const add = (ids: string[]) => {
    addToBag(ids)
    toast(ids.length === 1 ? `${fromBag(ids[0]).p.title} ${t.inBag[lang]}` : `${ids.length} ${t.manyInBag[lang]}`)
  }
  const remove = (id: string) => {
    const pieces = bag.filter((x) => x === id)
    removeFromBag(id)
    toast(`${fromBag(id).p.title} ${s.removed[lang]}`, () => addToBag(pieces))
    main.current?.querySelector<HTMLElement>('h1')?.focus()
  }
  // A new page starts at its top, and a screen reader starts at its name
  const main = useRef<HTMLDivElement>(null)
  const arrived = useRef(false)
  useEffect(() => {
    if (!arrived.current) {
      arrived.current = true
      return
    }
    scrollTo(0, 0)
    main.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }, [sub])
  const store = `#/store/${shopperId}`
  const product = sub?.startsWith('p/') ? productById.get(sub.slice(2)) : undefined
  const kind = opening.page === page ? opening.kind : null
  const parts = { shopper, decision, slides, lang, onAdd: add }

  return (
    <div className="store-layout">
      <div className="store" lang={lang}>
        <SiteHeader page={sub && !product ? null : page} homeHref={`${store}/home`} store={store} lang={lang} bagCount={bag.length} onOpen={open} />
        <div ref={main}>
          {!sub && (
            <h1 className="sr-only" tabIndex={-1}>
              {page === 'home' ? 'Mavera' : pageLabels[page][lang]}
            </h1>
          )}

          {product ? (
            <ProductPage key={product.id} product={product} shopper={shopper} lang={lang} store={store} onAdd={add} />
          ) : sub === 'bag' ? (
            <BagPage bag={bag} lang={lang} store={store} onRemove={remove} onShop={() => open('lips')} />
          ) : sub === 'account' ? (
            <AccountPage shopper={shopper} lang={lang} store={store} onAdd={add} onConsent={(on) => setConsent(shopper.id, on)} />
          ) : sub === 'quiz' ? (
            <QuizPage lang={lang} store={store} onAdd={add} />
          ) : page === 'home' ? (
            <Home {...parts} onShopAll={() => open('lips')} onQuiz={() => go({ sub: 'quiz' })} />
          ) : (
            <Category key={`${page}:${opening.n}`} {...parts} page={page} kind={kind} />
          )}
        </div>

        <footer className="wrap store__footer">
          <span className="wordmark wordmark--small">Mavera</span>
          <p>{t.footer[lang]}</p>
        </footer>
      </div>

      {/* It explains a banner, so it stands only where there can be one */}
      {!sub && <DecisionTrace shopper={shopper} decision={decision} copy={copy} open={showTrace} onOpenChange={setShowTrace} />}
    </div>
  )
}

interface PageProps {
  shopper: Shopper
  decision: Decision
  slides: Slide[]
  lang: Lang
  onAdd: (productIds: string[]) => void
}

type HomeTab = 'picked' | 'best' | 'tryon'

function Home({ shopper, decision, slides, lang, onAdd, onShopAll, onQuiz }: PageProps & { onShopAll: () => void; onQuiz: () => void }) {
  const { setConsent } = useStore()
  const [tab, setTab] = useState<HomeTab>('picked')

  // "Picked for you" starts from the engine's decision.
  const picked = (() => {
    const m = decision.match
    if (!m) return BEST_SELLERS
    const p = productById.get(m.productId)!
    const ids = [p.id, ...p.complements, ...products.filter((x) => x.category === p.category).map((x) => x.id), ...BEST_SELLERS]
    return [...new Set(ids)].filter((id) => id !== m.anchorProductId)
  })()
  const ids = tab === 'picked' ? picked : tab === 'best' ? BEST_SELLERS : products.filter((p) => p.tryOn).map((p) => p.id)

  return (
    <>
      <div className="wrap slot">
        <HeroSlider slides={slides} lang={lang} store={`#/store/${shopper.id}`} onAdd={(id) => onAdd([id])} />
        <div className="slot__meta">
          <WhyPopover decision={decision} shopper={shopper} lang={lang} onConsent={(v) => setConsent(shopper.id, v)} />
        </div>
      </div>
      <SectionTabs
        tabs={[
          { id: 'picked', label: t.picked[lang] },
          { id: 'best', label: t.best[lang] },
          { id: 'tryon', label: t.tryOnTab[lang] },
        ]}
        value={tab}
        onChange={setTab}
        more={{ label: t.shopAll[lang], onClick: onShopAll }}
      />
      <ProductGrid list={ids.slice(0, 8).map((id) => productById.get(id)!)} lang={lang} onAdd={(id) => onAdd([id])} productHref={(id) => `#/store/${shopper.id}/p/${id}`} />
      <BundleSection shopper={shopper} lang={lang} onAdd={onAdd} />
      <QuizPanel lang={lang} onStart={onQuiz} />
    </>
  )
}

/** One category: FilterBar, then the grid, with the personalised banner in its first cell. */
function Category({ shopper, decision, slides, lang, onAdd, page, kind }: PageProps & { page: PageContext; kind: string | null }) {
  const { setConsent } = useStore()
  const [filter, setFilter] = useState<ProductFilter>({ ...noFilter, kind })
  const inPage = products.filter((p) => p.category === page)
  const promoId = decision.match?.productId

  return (
    <>
      <FilterBar products={inPage} value={filter} onChange={setFilter} lang={lang} />
      <ProductGrid
        list={filterProducts(inPage, filter).filter((p) => p.id !== promoId)}
        lang={lang}
        onAdd={(id) => onAdd([id])}
        productHref={(id) => `#/store/${shopper.id}/p/${id}`}
        empty={t.noMatch[lang]}
        emptyAction={
          <Button variant="quiet" onClick={() => setFilter(noFilter)}>
            {t.clearFilters[lang]}
          </Button>
        }
        promo={
          promoId && (
            <PromoCard
              slide={slides[0]}
              lang={lang}
              onAdd={() => onAdd([promoId])}
              href={`#/store/${shopper.id}/p/${promoId}`}
              why={<WhyPopover decision={decision} shopper={shopper} lang={lang} onConsent={(v) => setConsent(shopper.id, v)} placement="above" align="start" tone="on-colour" />}
            />
          )
        }
      />
    </>
  )
}
