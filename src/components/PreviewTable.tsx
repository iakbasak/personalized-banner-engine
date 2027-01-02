import { useLayoutEffect, useRef, useState } from 'react'
import { products } from '../data/catalog'
import type { PageContext, Shopper } from '../engine/types'
import { pageLabels } from '../state/pages'
import { useBanner } from '../state/useBanner'
import { useStore } from '../state/useStore'
import { Banner } from './Banner'
import { ProductGrid } from './ProductCard'
import { PromoCard } from './PromoCard'
import { StatusPill } from './StatusPill'

interface PreviewTableProps {
  shoppers: Shopper[]
  pages: PageContext[]
  /** Blanks the cells where no case fired, so the ones that did stand out. */
  onlyPersonal: boolean
  onOpen: (shopperId: string, page: PageContext) => void
}

/** Every shopper on every page at once, drawn with the store's own components. Guideline: design/components/PreviewTable.md. */
export function PreviewTable({ shoppers, pages, onlyPersonal, onOpen }: PreviewTableProps) {
  return (
    <div className="ptable-wrap">
      <table className="ptable" style={{ ['--cols' as string]: pages.length }}>
        <thead>
          <tr>
            <th scope="col" className="ptable__corner">
              Shopper
            </th>
            {pages.map((p) => (
              <th key={p} scope="col">
                {pageLabels[p].en}
                <span className="ptable__type">{p === 'home' ? 'Home slider' : 'Category banner'}</span>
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
                {!s.consent && <StatusPill status="warning">Personalisation off</StatusPill>}
              </th>
              {pages.map((p) => (
                <Cell key={p} shopper={s} page={p} onlyPersonal={onlyPersonal} onOpen={onOpen} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Cell({ shopper, page, onlyPersonal, onOpen }: { shopper: Shopper; page: PageContext } & Pick<PreviewTableProps, 'onlyPersonal' | 'onOpen'>) {
  const { lang } = useStore()
  const { decision, copy } = useBanner(shopper, page)
  const personal = !!decision.match
  const label = decision.rule?.name ?? (page === 'home' ? 'Editorial slider' : 'No banner')
  return (
    <td className={`ptable__cell ${personal ? 'is-personal' : 'is-fallback'}`}>
      <button className="ptable__btn" onClick={() => onOpen(shopper.id, page)}>
        <span className="sr-only">
          Open {shopper.name} on {pageLabels[page].en}:{onlyPersonal && !personal ? ` ${label}` : ' '}
        </span>
        {onlyPersonal && !personal ? (
          <span className="ptable__blank" aria-hidden="true">
            –
          </span>
        ) : page === 'home' ? (
          <span className="mini" aria-hidden="true">
            <Banner match={decision.match} layout={decision.rule?.layout ?? null} copy={copy} lang={lang} />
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
        <ProductGrid list={list} lang={lang} promo={decision.match ? <PromoCard slide={slides[0]} lang={lang} /> : null} />
      </span>
    </span>
  )
}
