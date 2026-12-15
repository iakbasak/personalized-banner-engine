import type { CSSProperties } from 'react'
import { productById, productImage } from '../data/catalog'
import { bannerPalette } from '../engine/color'
import type { ResolvedCopy } from '../engine/copy'
import type { BannerLayout, CaseMatch, Category, Lang } from '../engine/types'

/** Pigment mark behind the product. Its shape follows how the product meets the skin. */
const swatchPath: Record<Category, string> = {
  // a lipstick stroke
  lips: 'M18 128 C60 70 130 58 210 66 C270 72 318 92 352 82 C372 76 380 96 366 112 C330 150 262 142 196 146 C128 150 70 176 34 170 C12 166 6 146 18 128 Z',
  // a liner flick
  eyes: 'M14 150 C90 132 190 112 300 70 C330 58 360 44 380 30 C372 54 344 80 300 104 C220 148 120 172 30 176 C10 177 2 158 14 150 Z',
  // a powder dab
  face: 'M200 18 C292 20 368 70 372 150 C376 232 300 286 204 286 C112 286 30 236 28 152 C26 72 106 16 200 18 Z',
  // a drop of formula
  skincare: 'M196 14 C240 86 330 132 330 200 C330 260 270 300 200 300 C130 300 70 260 70 200 C70 132 156 86 196 14 Z',
}

const t = {
  inOrder: { tr: 'Siparişinde', en: 'In your order' },
  inRoutine: { tr: 'Rutininde', en: 'In your routine' },
  sameShade: { tr: 'Aynı ton', en: 'Same shade' },
  newIn: { tr: 'Yeni sezon', en: 'New season' },
}

interface Props {
  match: CaseMatch | null
  layout: BannerLayout | null
  copy: ResolvedCopy
  lang: Lang
  /** Mini banners in the admin don't take focus. */
  interactive?: boolean
}

export function Banner({ match, layout, copy, lang, interactive = true }: Props) {
  if (!match) return <EditorialBanner copy={copy} interactive={interactive} />

  const product = productById.get(match.productId)!
  const anchor = match.anchorProductId ? productById.get(match.anchorProductId) : undefined
  const pal = bannerPalette(product)
  const style = {
    '--bn-bg': pal.background,
    '--bn-surface': pal.surface,
    '--bn-accent': pal.accent,
    '--bn-on-accent': pal.onAccent,
    '--bn-swatch': pal.swatch,
  } as CSSProperties

  return (
    <article className={`banner banner--${layout}`} style={style} aria-label={copy.headline}>
      <div className="banner__copy">
        <h2 className="banner__headline">{copy.headline}</h2>
        <p className="banner__body">{copy.body}</p>
        <a className="banner__cta" href={interactive ? `#/store` : undefined} tabIndex={interactive ? 0 : -1} onClick={(e) => e.preventDefault()}>
          {copy.cta}
        </a>
      </div>

      <div className="banner__stage">
        <svg className="banner__swatch" viewBox="0 0 400 320" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
          <path d={swatchPath[product.category]} fill="var(--bn-swatch)" />
        </svg>

        {layout === 'pair' && anchor && (
          <figure className="banner__anchor">
            <img src={productImage(anchor.id)} alt="" />
            <figcaption>{(match.caseId === 'routine_gap' ? t.inRoutine : t.inOrder)[lang]}</figcaption>
          </figure>
        )}

        <img className="banner__product" src={productImage(product.id)} alt={`${product.title} ${product.shade.name}`} />

        {layout === 'refill' && (
          <span className="banner__chip">
            <i style={{ background: product.shade.hex }} />
            {t.sameShade[lang]}: {product.shade.name}
          </span>
        )}
      </div>
    </article>
  )
}

function EditorialBanner({ copy, interactive }: { copy: ResolvedCopy; interactive: boolean }) {
  const trio = ['lip-velvet-021', 'lip-velvet-012', 'lip-velvet-007']
  return (
    <article className="banner banner--editorial" aria-label={copy.headline}>
      <div className="banner__copy">
        <h2 className="banner__headline">{copy.headline}</h2>
        <p className="banner__body">{copy.body}</p>
        <a className="banner__cta" href={interactive ? '#/store' : undefined} tabIndex={interactive ? 0 : -1} onClick={(e) => e.preventDefault()}>
          {copy.cta}
        </a>
      </div>
      <div className="banner__stage banner__stage--trio">
        {trio.map((id, i) => (
          <img key={id} className={`banner__trio banner__trio--${i}`} src={productImage(id)} alt="" />
        ))}
      </div>
    </article>
  )
}
