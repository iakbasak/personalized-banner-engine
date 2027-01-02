import { useState } from 'react'
import { t } from '../data/storeText'
import type { Lang, PageContext } from '../engine/types'
import { PAGES, pageLabels } from '../state/pages'
import { Icon } from './Icon'
import { icons } from './icons'
import { MegaMenu } from './MegaMenu'
import { Tooltip } from './Tooltip'

interface SiteHeaderProps {
  page: PageContext
  /** Where the wordmark goes. */
  homeHref: string
  lang: Lang
  /** How many products are in the bag. */
  bagCount: number
  /** Opens a category, and optionally one product type in it. */
  onOpen: (page: PageContext, kind?: string | null) => void
}

/** The store's header, once at the top of every store page. Guideline: design/components/SiteHeader.md. */
export function SiteHeader({ page, homeHref, lang, bagCount, onOpen }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const bag = `Bag, ${bagCount} ${bagCount === 1 ? 'product' : 'products'}`
  const close = () => setMenuOpen(false)
  const open = (p: PageContext, kind: string | null = null) => {
    close()
    onOpen(p, kind)
  }
  const link = (p: PageContext) => (
    <button key={p} className={p === page ? 'is-active' : ''} aria-current={p === page ? 'page' : undefined} onClick={() => open(p)} onMouseEnter={close}>
      {pageLabels[p][lang]}
    </button>
  )

  return (
    <header className="store__header" onMouseLeave={close}>
      <div className="wrap store__bar">
        <a className="wordmark" href={homeHref}>
          Mavera
        </a>
        <nav className="store__nav" aria-label="Categories">
          {link('home')}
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
          {PAGES.filter((p) => p !== 'home').map(link)}
          {menuOpen && <MegaMenu lang={lang} onPick={open} onClose={close} />}
        </nav>
        <div className="store__icons">
          <Tooltip text="Search">
            <button className="icon-btn" aria-label="Search">
              <Icon d={icons.search} />
            </button>
          </Tooltip>
          <Tooltip text="Account">
            <button className="icon-btn" aria-label="Account">
              <Icon d={icons.user} />
            </button>
          </Tooltip>
          <Tooltip text={bag}>
            <button className="icon-btn" aria-label={bag}>
              <Icon d={icons.bag} />
              {bagCount > 0 && (
                <span className="icon-btn__count" aria-hidden="true">
                  {bagCount}
                </span>
              )}
            </button>
          </Tooltip>
        </div>
      </div>
    </header>
  )
}
