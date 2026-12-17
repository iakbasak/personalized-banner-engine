import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Banner } from '../../components/Banner'
import { products } from '../../data/catalog'
import { evaluate } from '../../engine/evaluate'
import type { PageContext, Shopper } from '../../engine/types'
import { useStore } from '../../state/useStore'
import { PAGES, pageLabels } from '../../state/pages'
import { useBanner } from '../../state/useBanner'
import { ProductGrid, PromoCard } from '../Storefront'
import { ChoiceChips } from '../../components/ChoiceChips'

type BannerType = 'all' | 'slider' | 'vertical'
const typeOf = (p: PageContext): Exclude<BannerType, 'all'> => (p === 'home' ? 'slider' : 'vertical')

/**
 * Every shopper on every page, as a table. Filters narrow it to the pages or
 * banner type you are checking; "Personalised only" blanks the fallbacks so
 * the cases that fired stand out.
 */
export function Preview() {
  const { shoppers, rules } = useStore()
  const [pages, setPages] = useState<PageContext[]>([])
  const [type, setType] = useState<BannerType>('all')
  const [onlyPersonal, setOnlyPersonal] = useState(false)

  const cols = PAGES.filter((p) => (pages.length === 0 || pages.includes(p)) && (type === 'all' || typeOf(p) === type))

  const counts = useMemo(() => {
    let personal = 0
    for (const s of shoppers) for (const p of cols) if (evaluate(s, p, rules, products).match) personal++
    return { personal, total: shoppers.length * cols.length }
  }, [shoppers, rules, cols])

  return (
    <div className="admin-page admin-page--wide">
      <header className="admin-page__head">
        <div>
          <h1>Preview</h1>
          <p className="muted">What each shopper sees on each page, with the rules as they are set now. Select a cell to open it in the storefront.</p>
        </div>
      </header>

      <div className="filter-row" role="group" aria-label="Filters">
        <div className="filter-row__group">
          <span className="filter-row__label">Page</span>
          <ChoiceChips label="Pages" allLabel="All" options={PAGES.map((p) => ({ id: p, label: pageLabels[p].en }))} value={pages} onChange={setPages} />
        </div>
        <div className="filter-row__group">
          <span className="filter-row__label">Banner</span>
          <div className="fseg">
            {(
              [
                ['all', 'All'],
                ['slider', 'Home slider'],
                ['vertical', 'Category banner'],
              ] as const
            ).map(([id, label]) => (
              <button key={id} aria-pressed={type === id} onClick={() => setType(id)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <label className="check">
          <input type="checkbox" checked={onlyPersonal} onChange={(e) => setOnlyPersonal(e.target.checked)} />
          Personalised only
        </label>
        <span className="filter-row__count">
          <strong>{counts.personal}</strong> of {counts.total} slots personalised
        </span>
      </div>

      {cols.length === 0 ? (
        <p className="empty-state">No page matches these filters. The home slider only runs on Home; category banners only on Lips, Eyes, Face and Prep &amp; set.</p>
      ) : (
        <div className="ptable-wrap">
          <table className="ptable" style={{ ['--cols' as string]: cols.length }}>
            <thead>
              <tr>
                <th scope="col" className="ptable__corner">
                  Shopper
                </th>
                {cols.map((p) => (
                  <th key={p} scope="col">
                    {pageLabels[p].en}
                    <span className="ptable__type">{typeOf(p) === 'slider' ? 'Home slider' : 'Category banner'}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shoppers.map((s) => (
                <tr key={s.id}>
                  <th scope="row" className="ptable__who">
                    <strong>{s.name}</strong>
                    <small>{s.summary}</small>
                    {!s.consent && <span className="pill pill--warn">Personalisation off</span>}
                  </th>
                  {cols.map((p) => (
                    <Cell key={p} shopper={s} page={p} onlyPersonal={onlyPersonal} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function Cell({ shopper, page, onlyPersonal }: { shopper: Shopper; page: PageContext; onlyPersonal: boolean }) {
  const { lang, go } = useStore()
  const { decision, copy } = useBanner(shopper, page)
  const personal = !!decision.match
  const label = decision.rule?.name ?? (page === 'home' ? 'Editorial slider' : 'No banner')
  return (
    <td className={`ptable__cell ${personal ? 'is-personal' : 'is-fallback'}`}>
      <button className="ptable__btn" onClick={() => go({ view: 'store', shopperId: shopper.id, page })}>
        <span className="sr-only">
          Open {shopper.name} on {pageLabels[page].en}:{onlyPersonal && !personal ? ` ${label}` : ' '}
        </span>
        {onlyPersonal && !personal ? (
          <span className="ptable__blank" aria-hidden="true">
            –
          </span>
        ) : page === 'home' ? (
          <span className="mini" aria-hidden="true">
            <Banner match={decision.match} layout={decision.rule?.layout ?? null} copy={copy} lang={lang} interactive={false} />
          </span>
        ) : (
          <CategoryRow shopper={shopper} page={page} />
        )}
        {!(onlyPersonal && !personal) && (
          <span className="ptable__label">
            {personal ? <span className="ptable__dot" aria-hidden="true" /> : null}
            {label}
          </span>
        )}
      </button>
    </td>
  )
}

/** Width of the start of a category row: the vertical banner plus one product. */
const ROW_W = 692

/**
 * The first row of a category page, as the shopper would see it: the vertical
 * banner in the first cell when a case matched, otherwise products only.
 * Rendered at full size and scaled down to the column.
 */
function CategoryRow({ shopper, page }: { shopper: Shopper; page: PageContext }) {
  const { lang } = useStore()
  const { decision, slides } = useBanner(shopper, page)
  const box = useRef<HTMLSpanElement>(null)
  const [scale, setScale] = useState(0.3)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / ROW_W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const promoId = decision.match?.productId
  const list = products.filter((p) => p.category === page && p.id !== promoId).slice(0, promoId ? 1 : 2)
  return (
    <span className={`mini-cat ${promoId ? '' : 'is-empty'}`} ref={box} style={{ height: 470 * scale }} aria-hidden="true">
      <span className="mini-cat__inner" style={{ width: ROW_W, scale: String(scale) }}>
        <ProductGrid
          list={list}
          lang={lang}
          interactive={false}
          promo={
            decision.match ? (
              <PromoCard
                slide={slides[0]}
                lang={lang}
                interactive={false}
                why={
                  <span className="why-pop why-pop--on-colour">
                    <span className="why-pop__trigger">Why am I seeing this?</span>
                  </span>
                }
              />
            ) : null
          }
        />
      </span>
    </span>
  )
}
