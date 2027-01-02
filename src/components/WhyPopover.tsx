import { useEffect, useId, useRef, useState } from 'react'
import type { Decision, Lang, Shopper } from '../engine/types'
import { explain, explainFooter } from './Explain'

const t = {
  why: { tr: 'Bunu neden görüyorum?', en: 'Why am I seeing this?' },
  title: { tr: 'Bu öneriyi neden görüyorsun', en: 'Why you’re seeing this' },
  off: {
    tr: 'Kişiselleştirilmiş içerik kapalı, bu yüzden herkesle aynı banner’ları görüyorsun. Açarsan siparişlerine ve sanal denemelerine göre öneriler gösteririz.',
    en: 'Personalised content is off, so you see the same banners as everyone. Turn it on to get suggestions based on your orders and try-ons.',
  },
  generic: {
    tr: 'Bu banner herkese aynı gösteriliyor. Şu an bu sayfaya uyan kişisel bir öneri yok, bu yüzden güncel koleksiyonu görüyorsun.',
    en: 'This banner is the same for everyone. Nothing personal fits this page right now, so you see the current collection.',
  },
  turnOff: { tr: 'Kişiselleştirmeyi kapat', en: 'Turn off personalisation' },
  turnOn: { tr: 'Kişiselleştirmeyi aç', en: 'Turn on personalisation' },
  close: { tr: 'Tamam', en: 'Got it' },
}

/**
 * "Why am I seeing this?" as a small popover anchored to the link.
 * Opens on click, closes on Escape, outside click or "Got it".
 */
export function WhyPopover({
  decision,
  shopper,
  lang,
  onConsent,
  placement = 'below',
  align = 'end',
  tone = 'light',
}: {
  decision: Decision
  shopper: Shopper
  lang: Lang
  onConsent: (v: boolean) => void
  placement?: 'above' | 'below'
  align?: 'start' | 'end'
  tone?: 'light' | 'on-colour'
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLSpanElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    addEventListener('keydown', onKey)
    addEventListener('pointerdown', onDown)
    return () => {
      removeEventListener('keydown', onKey)
      removeEventListener('pointerdown', onDown)
    }
  }, [open])

  const body = !shopper.consent ? { reason: t.off[lang], detail: '' } : decision.match ? explain(decision.match, lang) : { reason: t.generic[lang], detail: '' }

  return (
    <span className={`why-pop why-pop--${tone}`} ref={root}>
      <button className="why-pop__trigger" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
        {t.why[lang]}
      </button>
      {open && (
        <span className={`why-pop__panel is-${placement} is-${align}`} id={id} role="dialog" aria-label={t.title[lang]} lang={lang}>
          <strong className="why-pop__title">{t.title[lang]}</strong>
          <span className="why-pop__reason">{body.reason}</span>
          {body.detail && <span className="why-pop__detail">{body.detail}</span>}
          {shopper.consent && <span className="why-pop__foot">{explainFooter(decision.match ? decision.rule : null, lang)}</span>}
          <span className="why-pop__actions">
            {shopper.id !== 'guest' && (
              <button className="why-pop__toggle" onClick={() => onConsent(!shopper.consent)}>
                {shopper.consent ? t.turnOff[lang] : t.turnOn[lang]}
              </button>
            )}
            <button className="why-pop__close" onClick={() => setOpen(false)}>
              {t.close[lang]}
            </button>
          </span>
        </span>
      )}
    </span>
  )
}

/** The link without its popover, for a banner shown as a picture in the admin. */
export function WhyPicture({ lang }: { lang: Lang }) {
  return (
    <span className="why-pop why-pop--on-colour">
      <span className="why-pop__trigger">{t.why[lang]}</span>
    </span>
  )
}
