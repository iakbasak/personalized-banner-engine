import { useEffect, useState } from 'react'
import { BEST_SELLERS, productById, productImage } from '../data/catalog'
import { kindLabel, t } from '../data/storeText'
import type { Lang, PageContext } from '../engine/types'
import { Icon } from './Icon'
import { icons } from './icons'
import { Price } from './Price'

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
export function MegaMenu({ lang, onPick, productHref, onClose }: { lang: Lang; productHref: (productId: string) => string; onPick: (c: PageContext, k?: string | null) => void; onClose: () => void }) {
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
                <a className="mega__card" href={productHref(p.id)} onClick={onClose}>
                  <span className="mega__media">
                    <img src={productImage(p.id)} alt="" />
                  </span>
                  <span className="mega__text">
                    <small>{kindLabel[p.kind]?.[lang] ?? p.kind}</small>
                    <strong>{p.title}</strong>
                    <Price p={p} />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
