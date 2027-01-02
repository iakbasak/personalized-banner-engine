import type { CSSProperties } from 'react'
import { editorialRoutine } from '../data/copy'
import { productById, productImage } from '../data/catalog'
import { buys } from '../data/storeText'
import { bannerPalette } from '../engine/color'
import type { ResolvedCopy } from '../engine/copy'
import type { BannerLayout, CaseMatch, Lang } from '../engine/types'

/**
 * One hero slide (HeroSlide in the Mavera design system).
 * Fixed zones so nothing collides at any width: copy on the left 46%,
 * packshot in the right half above the chip, chip pinned bottom-right.
 * Sizes use cqi so the same component renders the storefront hero and the
 * admin thumbnails.
 */

export type Editorial = 'collection' | 'routine'

const t = {
  forYou: { tr: 'Senin için seçtik', en: 'Picked for you' },
  newIn: { tr: 'Yeni sezon', en: 'New season' },
  routine: { tr: 'Hazırlık & sabitleme', en: 'Prep & set' },
  goesWith: { tr: 'Şununla uyumlu:', en: 'Goes with your' },
  sameShade: { tr: 'Aynı ton', en: 'Same shade' },
  shades: { tr: '3 ruj, $22’dan başlayan', en: '3 lipsticks from $22' },
  steps: { tr: '3 adım', en: '3 steps' },
}

const price = (n: number) => `$${n}`

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

interface Props {
  match: CaseMatch | null
  layout: BannerLayout | null
  copy: ResolvedCopy
  lang: Lang
  /** Which editorial slide to draw when there is no match. */
  editorial?: Editorial
  /** The shopper's store address, such as #/store/emma: the links open the product's page. Without it the banner is a picture of itself. */
  store?: string
  /** Called when the button's words promise the bag: Add to bag, Reorder. */
  onAdd?: (productId: string) => void
}

export function Banner({ match, layout, copy, lang, editorial = 'collection', store, onAdd }: Props) {
  const product = match ? productById.get(match.productId) : undefined
  const anchor = match?.anchorProductId ? productById.get(match.anchorProductId) : undefined
  const href = store && `${store}/${product ? `p/${product.id}` : editorial === 'routine' ? 'face' : 'lips'}`

  let pal = { deep: '#7d0d21', glow: '#c4213d' }
  let tag = t.newIn[lang]
  let headline = copy.headline
  let cta = copy.cta
  let chipTitle = lang === 'tr' ? 'Velvet Matte koleksiyonu' : 'The Velvet Matte collection'
  let chipSub = t.shades[lang]
  let thumb = 'lip-velvet-007'
  let images: { id: string; cls: string }[] = [
    { id: 'lip-velvet-021', cls: 'slide__trio slide__trio--0' },
    { id: 'lip-velvet-012', cls: 'slide__trio slide__trio--1' },
    { id: 'lip-velvet-007', cls: 'slide__trio slide__trio--2' },
  ]

  if (product) {
    pal = bannerPalette(product)
    tag = t.forYou[lang]
    chipTitle = product.title
    thumb = product.id
    chipSub =
      layout === 'pair' && anchor ? `${t.goesWith[lang]} ${anchor.title}` : layout === 'refill' ? `${t.sameShade[lang]}: ${product.shade.name}` : `${product.shade.name}, ${price(product.price)}`
    images = [{ id: product.id, cls: 'slide__product' }]
    if (layout === 'pair' && anchor) images.unshift({ id: anchor.id, cls: 'slide__anchor' })
  } else if (editorial === 'routine') {
    pal = bannerPalette(productById.get('face-blush-petal')!)
    tag = t.routine[lang]
    ;({ headline, cta } = editorialRoutine[lang])
    chipTitle = 'Hydrating Setting Spray'
    chipSub = t.steps[lang]
    thumb = 'prep-spray'
    images = [
      { id: 'prep-primer', cls: 'slide__trio slide__trio--0' },
      { id: 'prep-powder', cls: 'slide__trio slide__trio--1 slide__trio--wide' },
      { id: 'prep-spray', cls: 'slide__trio slide__trio--2' },
    ]
  }

  const style = { '--bn-deep': pal.deep, '--bn-glow': pal.glow } as CSSProperties
  const kind = product ? layout : 'editorial'

  return (
    <article className={`slide slide--${kind}`} style={style} lang={lang} aria-label={headline}>
      <div className="slide__copy">
        <span className="slide__tag">{tag}</span>
        <h2 className="slide__headline">{headline}</h2>
        {store && onAdd && product && buys(cta) ? (
          <button className="slide__cta" onClick={() => onAdd(product.id)}>
            {cta}
          </button>
        ) : (
          <a className="slide__cta" href={href}>
            {cta}
          </a>
        )}
      </div>

      <div className="slide__stage" aria-hidden={!product}>
        {images.map((im) => (
          <img key={im.id + im.cls} className={im.cls} src={productImage(im.id)} alt={product && im.id === product.id ? `${product.title} ${product.shade.name}` : ''} />
        ))}
      </div>

      <a className="slide__chip" href={href}>
        <span className="slide__thumb">
          <img src={productImage(thumb)} alt="" />
        </span>
        <span className="slide__chip-text">
          {chipTitle}
          <small>{chipSub}</small>
        </span>
        <span className="slide__go">
          <Arrow />
        </span>
      </a>
    </article>
  )
}
