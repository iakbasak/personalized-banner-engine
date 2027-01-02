import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Accordion } from '../../components/Accordion'
import { Button } from '../../components/Button'
import { Price } from '../../components/Price'
import { ProductGrid } from '../../components/ProductCard'
import { ShadePicker } from '../../components/ShadePicker'
import { Smear } from '../../components/Smear'
import { productById, products } from '../../data/catalog'
import { claimsOf, headlineOf, howToUse, s } from '../../data/productText'
import { inShade, ownShade, shadeImage, shadesOf } from '../../data/shades'
import { kindLabel, t } from '../../data/storeText'
import { bannerPalette } from '../../engine/color'
import type { Lang, Product, Shopper } from '../../engine/types'
import { pageLabels } from '../../state/pages'

interface ProductPageProps {
  product: Product
  shopper: Shopper
  lang: Lang
  /** The shopper's store address, such as #/store/emma. */
  store: string
  /** Gets the product in its shade, as inShade writes it. */
  onAdd: (keys: string[]) => void
}

export function ProductPage({ product: p, shopper, lang, store, onAdd }: ProductPageProps) {
  const shades = shadesOf(p)
  const [shade, setShade] = useState(ownShade(p))
  const pal = bannerPalette(shade ? { ...p, shade } : p)
  // On a phone the pictures are a row to swipe, so the keyboard must reach it too
  const media = useRef<HTMLDivElement>(null)
  const [slides, setSlides] = useState(false)
  useEffect(() => {
    const look = new ResizeObserver(() => setSlides(media.current!.scrollWidth > media.current!.clientWidth))
    look.observe(media.current!)
    return () => look.disconnect()
  }, [])
  // Orders are the shopper's own, but only with consent does the store bring them up by itself
  const owned = shopper.consent && shade?.id === ownShade(p)?.id && shopper.orders.some((o) => o.items.includes(p.id))
  // What the catalogue pairs it with, then the rest of its category
  const goesWith = [...new Set([...p.complements, ...products.filter((x) => x.category === p.category).map((x) => x.id)])].filter((id) => id !== p.id).slice(0, 4)
  const use = howToUse(p, lang)

  return (
    <>
      <article className="wrap pdp">
        <div className="pdp__media" ref={media} tabIndex={slides ? 0 : undefined} role="group" aria-label={s.pictures[lang]}>
          <div className="pdp__tile">
            <img src={shadeImage(p, shade)} alt={shade ? `${p.title}, ${shade.name}` : p.title} />
          </div>
          {shade && (
            <>
              <div className="pdp__tile">
                <Smear product={p} hex={shade.hex} />
              </div>
              <div className="pdp__tile">
                <Smear product={p} hex={shade.hex} close />
              </div>
            </>
          )}
          <div className="pdp__tile pdp__tile--colour" style={{ '--bn-deep': pal.deep, '--bn-glow': pal.glow } as CSSProperties}>
            <img src={shadeImage(p, shade)} alt="" />
          </div>
        </div>
        <div className="pdp__info">
          <a className="pdp__up" href={`${store}/${p.category}`}>
            {pageLabels[p.category][lang]}
          </a>
          <h1 className="pdp__title" tabIndex={-1}>
            {p.title}
          </h1>
          <p className="pdp__kind">{kindLabel[p.kind]?.[lang] ?? p.kind}</p>
          <p className="pdp__price">
            <Price p={p} />
          </p>
          {shade && <ShadePicker shades={shades} value={shade} onChange={setShade} lang={lang} />}
          <div className="pdp__buy">
            <Button variant="storefront" size="large" disabled={shade?.soldOut} onClick={() => onAdd([inShade(p, shade)])}>
              {shade?.soldOut ? s.soldOut[lang] : owned ? s.again[lang] : t.addToBag[lang]}
            </Button>
            {shade?.soldOut ? <p className="pdp__out">{s.soldOutText[lang]}</p> : owned && <p className="pdp__owned">{s.owned[lang]}</p>}
          </div>
        </div>
      </article>
      <section className="pdp__more">
        <div className="wrap pdp__more-inner">
          <div>
            <h2 className="pdp__headline">{headlineOf(p, lang)}</h2>
            {shade && <p className="pdp__range">{s.range[lang].replace('{n}', String(shades.length))}</p>}
          </div>
          <Accordion
            sections={[
              {
                id: 'details',
                title: s.details[lang],
                content: (
                  <ul>
                    {claimsOf(p, lang).map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                ),
              },
              ...(use ? [{ id: 'use', title: s.howTo[lang], content: <p>{use}</p> }] : []),
              { id: 'delivery', title: s.delivery[lang], content: <p>{s.deliveryText[lang]}</p> },
            ]}
          />
        </div>
      </section>
      <section>
        <h2 className="wrap pdp__next">{s.goesWith[lang]}</h2>
        <ProductGrid list={goesWith.map((id) => productById.get(id)!)} lang={lang} onAdd={(id) => onAdd([id])} productHref={(id) => `${store}/p/${id}`} />
      </section>
    </>
  )
}
