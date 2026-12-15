import { productById } from '../data/catalog'
import type { ResolvedCopy } from '../engine/copy'
import type { Decision, Shopper, TraceStatus } from '../engine/types'
import { useStore } from '../state/store'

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

/** Internal view of the decision. Shown beside the storefront so reviewers can follow the engine. */
export function DecisionTrace({ shopper, decision, copy }: { shopper: Shopper; decision: Decision; copy: ResolvedCopy }) {
  const { rules } = useStore()
  const ruleName = (id: string) => rules.find((r) => r.id === id)?.name ?? id
  const timeline = [
    ...shopper.orders.map((o) => ({
      daysAgo: o.placedDaysAgo,
      text: `Order ${o.id}: ${o.items.map(productName).join(', ')}${o.deliveredDaysAgo !== null ? ` (delivered ${o.deliveredDaysAgo}d ago)` : ''}`,
    })),
    ...shopper.events.map((e) => ({ daysAgo: e.daysAgo, text: `${eventLabel[e.type]} ${productName(e.productId)}` })),
  ].sort((a, b) => a.daysAgo - b.daysAgo)

  return (
    <aside className="trace" aria-label="Decision trace">
      <section>
        <h3 className="trace__title">{shopper.name}</h3>
        <p className="trace__summary">{shopper.summary}</p>
        {timeline.length ? (
          <ol className="trace__timeline">
            {timeline.map((t, i) => (
              <li key={i}>
                <span className="trace__when">{t.daysAgo === 0 ? 'today' : `${t.daysAgo}d`}</span>
                {t.text}
              </li>
            ))}
          </ol>
        ) : (
          <p className="trace__empty">No orders or browsing yet.</p>
        )}
      </section>

      <section>
        <h3 className="trace__title">How the banner was chosen</h3>
        <p className="trace__summary">Cases are checked in priority order. The first one that fits this page wins.</p>
        <ul className="trace__cases">
          {decision.trace.map((t) => (
            <li key={t.caseId} className={`trace__case is-${t.status}`}>
              <div className="trace__case-head">
                <strong>{ruleName(t.caseId)}</strong>
                <span className="pill">{statusLabel[t.status]}</span>
              </div>
              <p>{t.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="trace__title">Copy</h3>
        <p className="trace__summary">
          {copy.source === 'editorial' && 'Editorial fallback, same for everyone.'}
          {copy.source === 'claude' && `Written by Claude, approved in review (variant ${copy.variantId.toUpperCase()}).`}
          {copy.source === 'human' && 'Edited by a person in review.'}
          {copy.source === 'template' && 'No reviewed copy for this product yet, so the safe template is used.'}
        </p>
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
    </aside>
  )
}
