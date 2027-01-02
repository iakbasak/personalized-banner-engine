import type { CSSProperties } from 'react'
import { productById, productImage } from '../data/catalog'
import { t } from '../data/storeText'
import { bannerPalette } from '../engine/color'
import type { Lang } from '../engine/types'
import { Button } from './Button'

/** One editorial invitation on the home page. Guideline: design/components/QuizPanel.md. */
export function QuizPanel({ lang, onStart }: { lang: Lang; onStart: () => void }) {
  const tile = (id: string, cls: string) => {
    const pal = bannerPalette(productById.get(id)!)
    return (
      <span className={`quiz__tile ${cls}`} style={{ '--bn-deep': pal.deep, '--bn-glow': pal.glow } as CSSProperties} aria-hidden="true">
        <img src={productImage(id)} alt="" />
      </span>
    )
  }
  return (
    <section className="wrap">
      <div className="quiz">
        {tile('face-found-n120', 'quiz__tile--a')}
        <div className="quiz__copy">
          <p className="eyebrow">{t.quizEyebrow[lang]}</p>
          <h2>{t.quizTitle[lang]}</h2>
          <p>{t.quizBody[lang]}</p>
          <Button variant="storefront" size="large" onClick={onStart}>
            {t.quizCta[lang]}
          </Button>
        </div>
        {tile('lip-gloss-03', 'quiz__tile--b')}
        {tile('face-concealer-n120', 'quiz__tile--c')}
      </div>
    </section>
  )
}
