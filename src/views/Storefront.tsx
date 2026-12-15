import { useState } from 'react'
import { Banner } from '../components/Banner'
import { DecisionTrace } from '../components/DecisionTrace'
import { explain } from '../components/Explain'
import { productImage, products } from '../data/catalog'
import type { PageContext } from '../engine/types'
import { PAGES, pageLabels, useStore } from '../state/store'
import { useBanner } from '../state/useBanner'

const t = {
  why: { tr: 'Bunu neden görüyorum?', en: 'Why am I seeing this?' },
  generic: {
    tr: 'Bu banner herkese gösterilen genel içerik.',
    en: 'This banner is the same for everyone.',
  },
  off: {
    tr: 'Kişiselleştirilmiş içerik kapalı. Herkese gösterilen banner’ı görüyorsun.',
    en: 'Personalised content is off. You see the same banner as everyone.',
  },
  turnOff: { tr: 'Kişiselleştirmeyi kapat', en: 'Turn off personalisation' },
  turnOn: { tr: 'Kişiselleştirmeyi aç', en: 'Turn on personalisation' },
  tryOn: { tr: 'Sanal dene', en: 'Try on' },
  products: { tr: 'ürün', en: 'products' },
}

export function Storefront() {
  const { shoppers, shopperId, page, go, lang, showTrace, setConsent } = useStore()
  const shopper = shoppers.find((s) => s.id === shopperId)!
  const { decision, copy } = useBanner(shopper, page)
  const [whyOpen, setWhyOpen] = useState(false)

  const list = page === 'home' ? products.filter((_, i) => i % 2 === 0) : products.filter((p) => p.category === page)

  return (
    <div className={`store-layout ${showTrace ? 'has-trace' : ''}`}>
      <div className="store">
        <header className="store__header">
          <a className="wordmark" href={`#/store/${shopperId}/home`}>
            mavera
          </a>
          <nav className="store__nav" aria-label="Categories">
            {PAGES.map((p: PageContext) => (
              <button key={p} className={p === page ? 'is-active' : ''} aria-current={p === page ? 'page' : undefined} onClick={() => go({ page: p })}>
                {pageLabels[p][lang]}
              </button>
            ))}
          </nav>
        </header>

        <div className="slot">
          <Banner match={decision.match} layout={decision.rule?.layout ?? null} copy={copy} lang={lang} />
          <div className="slot__meta">
            <button className="link" aria-expanded={whyOpen} onClick={() => setWhyOpen((v) => !v)}>
              {t.why[lang]}
            </button>
          </div>
          {whyOpen && (
            <div className="why" role="region" aria-label={t.why[lang]}>
              <p>{!shopper.consent ? t.off[lang] : decision.match ? explain(decision.match, lang) : t.generic[lang]}</p>
              {shopper.id !== 'guest' && (
                <button className="btn btn--quiet" onClick={() => setConsent(shopper.id, !shopper.consent)}>
                  {shopper.consent ? t.turnOff[lang] : t.turnOn[lang]}
                </button>
              )}
            </div>
          )}
        </div>

        <section className="grid-head">
          <h1>{pageLabels[page][lang]}</h1>
          <span>
            {list.length} {t.products[lang]}
          </span>
        </section>
        <ul className="grid">
          {list.map((p) => (
            <li key={p.id} className="card">
              <div className="card__media">
                <img src={productImage(p.id)} alt="" loading="lazy" />
                {p.tryOn && <span className="card__badge">{t.tryOn[lang]}</span>}
              </div>
              <h2 className="card__title">{p.title}</h2>
              <p className="card__shade">
                <i style={{ background: p.shade.hex }} />
                {p.shade.name}
              </p>
              <p className="card__price">{p.price.toLocaleString('tr-TR')} TL</p>
            </li>
          ))}
        </ul>
      </div>

      {showTrace && <DecisionTrace shopper={shopper} decision={decision} copy={copy} />}
    </div>
  )
}
