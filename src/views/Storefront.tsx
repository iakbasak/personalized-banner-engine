import { useState } from 'react'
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
import { WhyPopover } from '../components/WhyPopover'
import { BEST_SELLERS, productById, products } from '../data/catalog'
import { filterProducts, noFilter, type ProductFilter } from '../data/productFilter'
import { t } from '../data/storeText'
import type { Decision, Lang, PageContext, Shopper } from '../engine/types'
import type { Slide } from '../components/HeroSlider'
import { useStore } from '../state/useStore'
import { pageLabels } from '../state/pages'
import { useBanner } from '../state/useBanner'

export function Storefront() {
  const { shoppers, shopperId, page, go, lang, bag, addToBag, showTrace, setShowTrace } = useStore()
  const shopper = shoppers.find((s) => s.id === shopperId)!
  const { decision, copy, slides } = useBanner(shopper, page)
  // The product type picked in the Shop menu, kept until its category opens.
  const [opening, setOpening] = useState<{ page: PageContext; kind: string | null; n: number }>({ page, kind: null, n: 0 })
  const [said, setSaid] = useState('')

  const open = (next: PageContext, kind: string | null = null) => {
    setOpening((o) => ({ page: next, kind, n: o.n + 1 }))
    go({ page: next })
  }
  const add = (ids: string[]) => {
    addToBag(ids)
    setSaid(`${ids.map((id) => productById.get(id)!.title).join(', ')}: ${t.added[lang]}`)
  }
  const kind = opening.page === page ? opening.kind : null
  const parts = { shopper, decision, slides, lang, onAdd: add }

  return (
    <div className="store-layout">
      <div className="store" lang={lang}>
        <SiteHeader page={page} homeHref={`#/store/${shopperId}/home`} lang={lang} bagCount={bag.length} onOpen={open} />
        <h1 className="sr-only">{page === 'home' ? 'Mavera' : pageLabels[page][lang]}</h1>
        <p className="sr-only" role="status">
          {said}
        </p>

        {page === 'home' ? <Home {...parts} onShopAll={() => open('lips')} /> : <Category key={`${page}:${opening.n}`} {...parts} page={page} kind={kind} />}

        <footer className="wrap store__footer">
          <span className="wordmark wordmark--small">Mavera</span>
          <p>{t.footer[lang]}</p>
        </footer>
      </div>

      <DecisionTrace shopper={shopper} decision={decision} copy={copy} open={showTrace} onOpenChange={setShowTrace} />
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

function Home({ shopper, decision, slides, lang, onAdd, onShopAll }: PageProps & { onShopAll: () => void }) {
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
      <ProductGrid list={ids.slice(0, 8).map((id) => productById.get(id)!)} lang={lang} onAdd={(id) => onAdd([id])} />
      <BundleSection shopper={shopper} lang={lang} onAdd={onAdd} />
      <QuizPanel lang={lang} />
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
              why={<WhyPopover decision={decision} shopper={shopper} lang={lang} onConsent={(v) => setConsent(shopper.id, v)} placement="above" align="start" tone="on-colour" />}
            />
          )
        }
      />
    </>
  )
}
