import type { CSSProperties, ReactNode } from 'react'
import { productById, productImage } from '../data/catalog'
import { buys, usd } from '../data/storeText'
import { bannerPalette } from '../engine/color'
import type { Lang } from '../engine/types'
import type { Slide } from './HeroSlider'
import { WhyPicture } from './WhyPopover'

/** Slim packshots (lipstick, mascara…) are sized up so they hold the card like the round ones do. */
const TALL = new Set(['lipstick', 'lipliner', 'gloss', 'mascara'])

interface PromoCardProps {
  slide: Slide
  lang: Lang
  /** The WhyPopover. Without it the card is a picture of itself, for the admin: nothing in it can be pressed. */
  why?: ReactNode
  /** Called when the button's words promise the bag: Add to bag, Reorder. */
  onAdd?: () => void
  /** The product's page, for a button that says View product. */
  href?: string
}

/**
 * PersonalisedBanner, vertical format: on category pages the personalised
 * banner takes the first cell of the product grid, at the size of a
 * ProductCard, instead of a slider.
 */
export function PromoCard({ slide, lang, why, onAdd, href }: PromoCardProps) {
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
        {p.compareAt && <s>{usd(p.compareAt)}</s>}
        <strong>{usd(p.price)}</strong>
      </p>
      <div className="promo__foot">
        {why && onAdd && buys(slide.copy.cta) ? (
          <button className="promo__cta" onClick={onAdd}>
            {slide.copy.cta}
          </button>
        ) : why ? (
          <a className="promo__cta" href={href}>
            {slide.copy.cta}
          </a>
        ) : (
          <span className="promo__cta">{slide.copy.cta}</span>
        )}
        {why ?? <WhyPicture lang={lang} />}
      </div>
    </article>
  )
}
