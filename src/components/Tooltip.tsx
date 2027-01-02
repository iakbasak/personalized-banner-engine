import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState, type ReactElement } from 'react'

/** Long enough to move the pointer from the element onto the tooltip. */
const GRACE = 150
/** Between the tooltip and its element, and to the edge of the window. */
const GAP = 8

interface TooltipProps {
  /** One short sentence, two lines at most. Plain text: nothing in it can be pressed. */
  text: string
  /** One button or link. Anything else needs tabIndex={0}, so that the keyboard reaches it too. */
  children: ReactElement<{ 'aria-label'?: string; 'aria-describedby'?: string }>
}

/** A short explanation on hover and on keyboard focus. Never the only place that says it: a touch screen doesn't show it. Guideline: design/components/Tooltip.md. */
export function Tooltip({ text, children }: TooltipProps) {
  const [from, setFrom] = useState<'pointer' | 'focus' | null>(null)
  const anchor = useRef<HTMLSpanElement>(null)
  const tip = useRef<HTMLSpanElement>(null)
  const leaving = useRef<number>(undefined)
  const id = useId()
  const close = () => {
    clearTimeout(leaving.current)
    setFrom(null)
  }
  useEffect(() => () => clearTimeout(leaving.current), [])

  // The top layer keeps it above everything and out of every scrolling box. It then has to follow its element by itself.
  useLayoutEffect(() => {
    if (!from) return
    const el = tip.current!
    const place = () => {
      const a = anchor.current!.firstElementChild!.getBoundingClientRect()
      const b = el.getBoundingClientRect()
      el.style.left = `${Math.max(GAP, Math.min(document.documentElement.clientWidth - b.width - GAP, a.left + (a.width - b.width) / 2))}px`
      // Under its element, and above it where there is no room
      el.style.top = `${a.bottom + GAP + b.height > innerHeight - GAP ? a.top - b.height - GAP : a.bottom + GAP}px`
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFrom(null)
    el.showPopover()
    place()
    addEventListener('scroll', place, { capture: true, passive: true })
    addEventListener('resize', place)
    addEventListener('keydown', onKey)
    return () => {
      removeEventListener('scroll', place, { capture: true })
      removeEventListener('resize', place)
      removeEventListener('keydown', onKey)
    }
  }, [from])

  return (
    <span
      ref={anchor}
      className="tooltip-anchor"
      onPointerEnter={(e) => {
        clearTimeout(leaving.current)
        if (e.pointerType === 'mouse') setFrom((f) => f ?? 'pointer')
      }}
      onPointerLeave={() => {
        leaving.current = window.setTimeout(close, GRACE)
      }}
      onPointerDown={close}
      onClick={close}
      onFocus={(e) => e.target.matches(':focus-visible') && setFrom('focus')}
      onBlur={close}
    >
      {/* A name that says the same is not read twice */}
      {cloneElement(children, from && children.props['aria-label'] !== text ? { 'aria-describedby': id } : {})}
      {from && (
        <span ref={tip} popover="manual" role="tooltip" id={id} className={from === 'pointer' ? 'tooltip tooltip--waits' : 'tooltip'}>
          {text}
        </span>
      )}
    </span>
  )
}
