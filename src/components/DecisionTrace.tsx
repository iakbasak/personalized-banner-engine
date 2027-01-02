import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { productById, productImage } from '../data/catalog'
import { bannerPalette } from '../engine/color'
import type { ResolvedCopy } from '../engine/copy'
import type { Decision, Shopper, TraceStatus } from '../engine/types'
import { useStore } from '../state/useStore'
import { Tooltip } from './Tooltip'

const statusLabel: Record<TraceStatus, string> = {
  selected: 'Shown',
  matched: 'Matched, outranked',
  'no-signal': 'No signal',
  'not-on-this-page': 'Wrong page',
  'cooling-down': 'Cooling down',
  disabled: 'Off',
  'no-consent': 'No consent',
}

const factLabel: Record<string, string> = {
  shade: 'Shade',
  tryOns: 'Try-ons',
  lastTriedDaysAgo: 'Last try-on (days ago)',
  orderId: 'Order',
  deliveredDaysAgo: 'Delivered (days ago)',
  anchor: 'Pairs with',
  missingStep: 'Missing step',
  daysSincePurchase: 'Days since purchase',
  lifespanDays: 'Typical lifespan (days)',
  views: 'Views',
  windowDays: 'Window (days)',
  removedFromBag: 'Removed from bag',
}

const eventLabel = { view: 'Viewed', try_on: 'Tried on', add_to_cart: 'Added to bag', remove_from_cart: 'Removed from bag' }
const productName = (id: string) => {
  const p = productById.get(id)
  return p ? `${p.title} (${p.shade.name})` : id
}

type Tab = 'shopper' | 'cases' | 'copy'

/**
 * Internal view of the decision, floating over the storefront. It hangs from
 * the active shopper in the demo bar so a first-time visitor sees it at once:
 * folded it is one line (who, and which case won); a click opens the detail.
 */
export function DecisionTrace({ shopper, decision, copy, open, onOpenChange }: { shopper: Shopper; decision: Decision; copy: ResolvedCopy; open: boolean; onOpenChange: (v: boolean) => void }) {
  const { rules } = useStore()
  const [tab, setTab] = useState<Tab>('cases')
  const [pos, setPos] = useState<{ docked: boolean } | null>(null)
  const ref = useRef<HTMLElement>(null)
  const ruleName = (id: string) => rules.find((r) => r.id === id)?.name ?? id
  const winner = decision.trace.find((t) => t.status === 'selected')
  const product = decision.match ? productById.get(decision.match.productId) : undefined
  const pal = product ? bannerPalette(product) : null

  // Sit at the right end of the demo bar; opening drops the detail down from
  // there. If the bar has no room left of it, the folded chip docks
  // bottom-left instead of covering the store's navigation.
  useLayoutEffect(() => {
    const place = () => {
      const bar = document.querySelector<HTMLElement>('.demobar')
      const nav = document.querySelector<HTMLElement>('.shoppers')
      if (!bar || !nav || innerWidth < 720) return setPos(null)
      const room = innerWidth - nav.getBoundingClientRect().right - 16
      setPos({ docked: room < 340 })
    }
    place()
    addEventListener('resize', place)
    return () => removeEventListener('resize', place)
  }, [shopper.id])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onOpenChange(false)
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open, onOpenChange])

  const timeline = [
    ...shopper.orders.map((o) => ({
      daysAgo: o.placedDaysAgo,
      kind: 'order',
      text: `Order ${o.id}: ${o.items.map(productName).join(', ')}${o.deliveredDaysAgo !== null ? ` (delivered ${o.deliveredDaysAgo}d ago)` : ''}`,
    })),
    ...shopper.events.map((e) => ({ daysAgo: e.daysAgo, kind: e.type, text: `${eventLabel[e.type]} ${productName(e.productId)}` })),
  ].sort((a, b) => a.daysAgo - b.daysAgo)

  // Folded with no room in the bar: dock bottom-left so it never covers the store's navigation.
  const docked = !open && pos?.docked
  const place = docked ? 'is-docked' : pos && !pos.docked ? 'is-in-bar' : ''

  return (
    <aside ref={ref} className={`trace ${open ? '' : 'is-folded'} ${place}`} aria-label="Decision trace">
      <button className="trace__head" aria-expanded={open} onClick={() => onOpenChange(!open)}>
        <span className="trace__avatar" aria-hidden="true">
          {shopper.name[0]}
        </span>
        <span className="trace__who">
          <span className="trace__eyebrow">Decision trace</span>
          <span className={`trace__result ${winner ? 'is-on' : ''}`}>
            <i aria-hidden="true" />
            <span>
              {shopper.name}: {winner ? ruleName(winner.caseId) : shopper.consent ? 'editorial banner' : 'personalisation off'}
            </span>
          </span>
        </span>
        <span className="trace__more">{open ? 'Hide' : 'See why'}</span>
        <svg className="trace__chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <>
          <div className="trace__tabs" role="tablist">
            {(
              [
                ['cases', 'Cases'],
                ['shopper', 'Shopper'],
                ['copy', 'Copy'],
              ] as const
            ).map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'is-active' : ''} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </div>

          <div className="trace__body">
            {tab === 'shopper' && (
              <section>
                <p className="trace__summary">{shopper.summary}</p>
                {timeline.length ? (
                  <ol className="trace__timeline">
                    {timeline.map((t, i) => (
                      <li key={i} className={`is-${t.kind}`}>
                        <span className="trace__when">{t.daysAgo === 0 ? 'today' : `${t.daysAgo}d ago`}</span>
                        <span>{t.text}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="trace__empty">No orders or browsing yet.</p>
                )}
              </section>
            )}

            {tab === 'cases' && (
              <section>
                <p className="trace__summary">Checked in priority order. The first case that fits this page wins.</p>
                <ol className="trace__cases">
                  {decision.trace.map((t, i) => (
                    <li key={t.caseId} className={`trace__case is-${t.status}`}>
                      <span className="trace__rank">{i + 1}</span>
                      <div>
                        <div className="trace__case-head">
                          <strong>{ruleName(t.caseId)}</strong>
                          <span className="trace__pill">{statusLabel[t.status]}</span>
                        </div>
                        <p>{t.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {tab === 'copy' && (
              <section>
                <p className="trace__summary">
                  {copy.source === 'editorial' && 'Editorial fallback, same for everyone.'}
                  {copy.source === 'claude' && `Written by Claude, approved in review (variant ${copy.variantId.toUpperCase()}).`}
                  {copy.source === 'human' && 'Edited by a person in review.'}
                  {copy.source === 'template' && 'No reviewed copy for this product yet, so the safe template is used.'}
                </p>
                <blockquote className="trace__quote">
                  <strong>{copy.headline}</strong>
                  <span>{copy.cta}</span>
                </blockquote>
                {product && pal && (
                  <div className="trace__assets">
                    <figure className="trace__asset">
                      <span className="trace__thumb is-image">
                        <img src={productImage(product.id)} alt={`${product.title}, ${product.shade.name}`} />
                      </span>
                      <figcaption>
                        <span className="trace__asset-head">
                          Image{' '}
                          <Tooltip text="Picked by the engine from the catalogue, not by hand">
                            <span className="trace__auto" tabIndex={0}>
                              Auto
                            </span>
                          </Tooltip>
                        </span>
                        <span className="trace__asset-meta">{product.id}.png</span>
                      </figcaption>
                    </figure>
                    <figure className="trace__asset">
                      <span className="trace__thumb" style={{ '--bn-deep': pal.deep, '--bn-glow': pal.glow } as CSSProperties} />
                      <figcaption>
                        <span className="trace__asset-head">
                          Background{' '}
                          <Tooltip text="Built from the shade colour, darkened until white text passes 4.8:1">
                            <span className="trace__auto" tabIndex={0}>
                              Auto
                            </span>
                          </Tooltip>
                        </span>
                        <span className="trace__asset-meta">
                          <i style={{ background: pal.deep }} />
                          {pal.deep.toUpperCase()} <i style={{ background: pal.glow }} />
                          {pal.glow.toUpperCase()}
                        </span>
                      </figcaption>
                    </figure>
                    <p className="trace__note">Both come from {product.shade.name}: the catalogue packshot, and a gradient from the shade colour, darkened until white text passes 4.8:1.</p>
                  </div>
                )}
                {decision.match && (
                  <dl className="trace__facts">
                    {Object.entries(decision.match.facts).map(([k, v]) => (
                      <div key={k}>
                        <dt>{factLabel[k] ?? k}</dt>
                        <dd>{String(v)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </section>
            )}
          </div>
        </>
      )}
    </aside>
  )
}
