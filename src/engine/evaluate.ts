import type {
  CaseMatch,
  CaseRule,
  CaseType,
  Decision,
  PageContext,
  Product,
  Shopper,
  TraceEntry,
} from './types'

type Catalog = Map<string, Product>
type Finder = (s: Shopper, rule: CaseRule, catalog: Catalog) => CaseMatch | string

const name = (p: Product | undefined) => (p ? `${p.title} ${p.shade.name}` : 'unknown product')

/** Products the shopper bought at or after `daysAgo` (smaller daysAgo = more recent). */
function boughtSince(s: Shopper, productId: string, daysAgo: number) {
  return s.orders.some((o) => o.placedDaysAgo <= daysAgo && o.items.includes(productId))
}

function everOwned(s: Shopper, productId: string) {
  return s.orders.some((o) => o.items.includes(productId))
}

const finders: Record<CaseType, Finder> = {
  tried_not_bought(s, rule, catalog) {
    const { minDays, maxDays } = rule.params
    const tries = s.events.filter(
      (e) => e.type === 'try_on' && e.daysAgo >= minDays && e.daysAgo <= maxDays,
    )
    if (!tries.length) return `No try-on between ${minDays} and ${maxDays} days ago`

    const byProduct = new Map<string, number[]>()
    for (const t of tries) byProduct.set(t.productId, [...(byProduct.get(t.productId) ?? []), t.daysAgo])

    const candidates = [...byProduct.entries()]
      .filter(([id, days]) => !boughtSince(s, id, Math.max(...days)))
      .sort((a, b) => b[1].length - a[1].length || Math.min(...a[1]) - Math.min(...b[1]))
    if (!candidates.length) return 'Every shade they tried was bought afterwards'

    const [productId, days] = candidates[0]
    const p = catalog.get(productId)
    return {
      caseId: 'tried_not_bought',
      productId,
      facts: {
        shade: p?.shade.name ?? '',
        tryOns: days.length,
        lastTriedDaysAgo: Math.min(...days),
      },
    }
  },

  post_delivery_complement(s, rule, catalog) {
    const { minDaysAfterDelivery: min, maxDaysAfterDelivery: max } = rule.params
    const recent = s.orders.filter(
      (o) => o.deliveredDaysAgo !== null && o.deliveredDaysAgo >= min && o.deliveredDaysAgo <= max,
    )
    if (!recent.length) return `No order delivered between ${min} and ${max} days ago`

    for (const order of recent) {
      for (const itemId of order.items) {
        const item = catalog.get(itemId)
        // Skincare pairings belong to the routine case; keep the two from competing.
        if (item?.routineStep) continue
        const pick = item?.complements.find((c) => !everOwned(s, c))
        if (item && pick) {
          return {
            caseId: 'post_delivery_complement',
            productId: pick,
            anchorProductId: itemId,
            facts: { orderId: order.id, deliveredDaysAgo: order.deliveredDaysAgo ?? 0, anchor: name(item) },
          }
        }
      }
    }
    return 'Delivered items have no complements they don’t already own'
  },

  routine_gap(s, rule, catalog) {
    const { minDaysAfterDelivery: min, maxDaysAfterDelivery: max } = rule.params
    const owned = new Set(s.orders.flatMap((o) => o.items))
    const steps = [...catalog.values()].filter((p) => p.routineStep)
    const ownedSteps = new Set(steps.filter((p) => owned.has(p.id)).map((p) => p.routineStep))

    const anchors = s.orders
      .filter((o) => o.deliveredDaysAgo !== null && o.deliveredDaysAgo >= min && o.deliveredDaysAgo <= max)
      .flatMap((o) => o.items.map((id) => ({ order: o, product: catalog.get(id) })))
      .filter((x) => x.product?.routineStep)
    if (!anchors.length) return `No skincare delivered between ${min} and ${max} days ago`

    for (const { order, product } of anchors) {
      // Merchandiser-defined pairing wins (cream → toner), then walk back through the steps.
      const paired = product!.complements
        .map((id) => catalog.get(id))
        .find((p) => p?.routineStep && !ownedSteps.has(p.routineStep))
      if (paired) {
        return {
          caseId: 'routine_gap',
          productId: paired.id,
          anchorProductId: product!.id,
          facts: { anchor: product!.title, missingStep: paired.shade.name, deliveredDaysAgo: order.deliveredDaysAgo ?? 0 },
        }
      }
      for (let step = product!.routineStep! - 1; step >= 1; step--) {
        if (ownedSteps.has(step)) continue
        const missing = steps.find((p) => p.routineStep === step)
        if (missing) {
          return {
            caseId: 'routine_gap',
            productId: missing.id,
            anchorProductId: product!.id,
            facts: {
              anchor: product!.title,
              missingStep: missing.shade.name,
              deliveredDaysAgo: order.deliveredDaysAgo ?? 0,
            },
          }
        }
      }
    }
    return 'Routine has no gaps before the products they own'
  },

  replenishment(s, rule, catalog) {
    const { lifespanShare, maxOverdueDays } = rule.params
    const latest = new Map<string, number>()
    for (const o of s.orders)
      for (const id of o.items) latest.set(id, Math.min(latest.get(id) ?? Infinity, o.placedDaysAgo))
    if (!latest.size) return 'No past orders'

    const due = [...latest.entries()]
      .map(([id, days]) => ({ p: catalog.get(id)!, days }))
      .filter(({ p }) => p)
      .map((x) => ({ ...x, share: x.days / x.p.lifespanDays }))
      .filter(
        (x) => x.share * 100 >= lifespanShare && x.days <= x.p.lifespanDays + maxOverdueDays,
      )
      .sort((a, b) => b.share - a.share)
    if (!due.length) return `Nothing has reached ${lifespanShare}% of its typical lifespan`

    const { p, days } = due[0]
    return {
      caseId: 'replenishment',
      productId: p.id,
      facts: { shade: p.shade.name, daysSincePurchase: days, lifespanDays: p.lifespanDays },
    }
  },

  browse_abandon(s, rule) {
    const { minViews, windowDays } = rule.params
    const counts = new Map<string, number>()
    for (const e of s.events)
      if (e.type === 'view' && e.daysAgo <= windowDays) counts.set(e.productId, (counts.get(e.productId) ?? 0) + 1)

    const hit = [...counts.entries()]
      .filter(([id, n]) => n >= minViews && !boughtSince(s, id, windowDays))
      .sort((a, b) => b[1] - a[1])[0]
    if (!hit) return `No product viewed ${minViews}+ times in ${windowDays} days`

    const removed = s.events.some((e) => e.type === 'remove_from_cart' && e.productId === hit[0])
    return {
      caseId: 'browse_abandon',
      productId: hit[0],
      facts: { views: hit[1], windowDays, removedFromBag: removed ? 'yes' : 'no' },
    }
  },
}

/**
 * Pick the banner for one shopper on one page.
 * Pure function: same inputs, same decision. Every case leaves a trace entry
 * so the admin and the "Why am I seeing this?" panel can explain the result.
 */
export function evaluate(
  shopper: Shopper,
  page: PageContext,
  rules: CaseRule[],
  products: Product[],
): Decision {
  const catalog: Catalog = new Map(products.map((p) => [p.id, p]))
  const sorted = [...rules].sort((a, b) => b.priority - a.priority)

  if (!shopper.consent) {
    return {
      match: null,
      rule: null,
      trace: sorted.map((r) => ({
        caseId: r.id,
        status: 'no-consent',
        detail: 'Personalised content is switched off for this shopper',
      })),
    }
  }

  const trace: TraceEntry[] = []
  let winner: { rule: CaseRule; match: CaseMatch } | null = null

  for (const rule of sorted) {
    if (!rule.enabled) {
      trace.push({ caseId: rule.id, status: 'disabled', detail: 'Case is turned off' })
      continue
    }
    if (!rule.placements.includes(page)) {
      trace.push({ caseId: rule.id, status: 'not-on-this-page', detail: `Not placed on ${page}` })
      continue
    }
    const seen = shopper.impressions?.find((i) => i.caseId === rule.id && i.daysAgo < rule.cooldownDays)
    if (seen) {
      trace.push({
        caseId: rule.id,
        status: 'cooling-down',
        detail: `Shown ${seen.daysAgo} days ago, cooldown is ${rule.cooldownDays} days`,
      })
      continue
    }

    const result = finders[rule.id](shopper, rule, catalog)
    if (typeof result === 'string') {
      trace.push({ caseId: rule.id, status: 'no-signal', detail: result })
      continue
    }

    const product = catalog.get(result.productId)
    if (page !== 'home' && product?.category !== page) {
      trace.push({
        caseId: rule.id,
        status: 'not-on-this-page',
        detail: `Matched ${name(product)}, which belongs on ${product?.category}`,
        match: result,
      })
      continue
    }

    if (!winner) {
      winner = { rule, match: result }
      trace.push({ caseId: rule.id, status: 'selected', detail: `Recommends ${name(product)}`, match: result })
    } else {
      trace.push({
        caseId: rule.id,
        status: 'matched',
        detail: `Also matched ${name(product)}, lower priority than ${winner.rule.name}`,
        match: result,
      })
    }
  }

  return { match: winner?.match ?? null, rule: winner?.rule ?? null, trace }
}
