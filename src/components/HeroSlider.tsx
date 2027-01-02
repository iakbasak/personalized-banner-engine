import { useEffect, useRef, useState } from 'react'
import type { ResolvedCopy } from '../engine/copy'
import type { BannerLayout, CaseMatch, Lang } from '../engine/types'
import { Banner, type Editorial } from './Banner'

export interface Slide {
  key: string
  match: CaseMatch | null
  layout: BannerLayout | null
  copy: ResolvedCopy
  editorial?: Editorial
}

/**
 * HeroSlider: a native horizontal scroller, one snap point per slide, with
 * pagination dots in the Sleek style (active dot stretches into a bar).
 * Swipe, trackpad, dots and the arrow keys all move it. No autoplay: the
 * personalised slide stays put until the shopper moves on.
 */
export function HeroSlider({ slides, lang, store, onAdd }: { slides: Slide[]; lang: Lang; /** See Banner. */ store: string; /** See Banner. */ onAdd?: (productId: string) => void }) {
  const track = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const el = track.current
    if (!el) return
    const onScroll = () => setActive(Math.round(el.scrollLeft / el.clientWidth))
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  // A new shopper or page starts on the personalised slide.
  const first = slides[0]?.key
  const [shownFirst, setShownFirst] = useState(first)
  if (first !== shownFirst) {
    setShownFirst(first)
    setActive(0)
  }
  useEffect(() => {
    track.current?.scrollTo({ left: 0 })
  }, [first])

  const go = (i: number) => {
    const el = track.current
    if (!el) return
    const n = (i + slides.length) % slides.length
    el.scrollTo({ left: n * el.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label={lang === 'tr' ? 'Öne çıkanlar' : 'Highlights'}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(active + 1)
        if (e.key === 'ArrowLeft') go(active - 1)
      }}
    >
      <div className="hero__track" ref={track} tabIndex={0}>
        {slides.map((s, i) => (
          <div className="hero__slide" key={s.key} role="group" aria-roledescription="slide" aria-label={`${i + 1} / ${slides.length}`} inert={i !== active}>
            <Banner match={s.match} layout={s.layout} copy={s.copy} lang={lang} editorial={s.editorial} store={store} onAdd={onAdd} />
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="hero__dots">
          {slides.map((s, i) => (
            <button key={s.key} className={i === active ? 'is-on' : ''} aria-label={`${i + 1}`} aria-current={i === active} onClick={() => go(i)} />
          ))}
        </div>
      )}
    </section>
  )
}
