import { LANGS, langName } from '../data/languages'
import { resolveCopy } from '../engine/copy'
import type { BannerLayout, CaseType, CopyEntry, Product } from '../engine/types'
import { Banner } from './Banner'
import { Flag } from './Flag'
import { StatusPill } from './StatusPill'

interface NowPreviewProps {
  caseId: CaseType
  product: Product
  /** The product the shopper already owns, when the case pairs two. */
  anchor?: Product
  layout: BannerLayout
  /** The whole copy library. The banner resolves its words from it, exactly as the store does. */
  copy: CopyEntry[]
}

/** What shoppers get right now for a copy set, in each language. Guideline: design/components/NowPreview.md. */
export function NowPreview({ caseId, product, anchor, layout, copy }: NowPreviewProps) {
  const variants = copy.find((e) => e.key === `${caseId}:${product.id}`)?.variants ?? []
  const match = { caseId, productId: product.id, anchorProductId: anchor?.id, facts: {} }
  return (
    <div className="now-preview">
      {LANGS.map((lang) => {
        const live = variants.filter((v) => v.lang === lang && v.status === 'approved')
        return (
          <figure className="now-preview__item" key={lang}>
            <figcaption className="now-preview__head">
              <Flag lang={lang} />
              {langName(lang)}
              <StatusPill status={live.length ? 'live' : 'auto'}>{live.length ? 'Live' : 'Auto'}</StatusPill>
              <span className="now-preview__src">{live.length ? `Variant ${live.map((v) => v.id.toUpperCase()).join(' and ')}${live.length > 1 ? ', split' : ''}` : 'From the template'}</span>
            </figcaption>
            <span className="mini">
              <Banner match={match} layout={layout} copy={resolveCopy(match, product, anchor, lang, copy)} lang={lang} />
            </span>
          </figure>
        )
      })}
    </div>
  )
}
