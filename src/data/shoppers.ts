import type { Shopper } from '../engine/types'

/**
 * Demo shoppers. Each one is built to trigger exactly one case, plus two
 * control shoppers (no history, no consent) that must fall back to the
 * editorial banner. Times are relative ("daysAgo") so the demo never goes stale.
 */
export const shoppers: Shopper[] = [
  {
    id: 'ayse',
    name: 'Ayşe',
    summary: 'Tried 007 Bold Red in virtual try-on twice, did not buy',
    consent: true,
    orders: [{ id: 'MV-10311', placedDaysAgo: 64, deliveredDaysAgo: 61, items: ['lip-gloss-03'] }],
    events: [
      { type: 'view', productId: 'lip-velvet-007', daysAgo: 4 },
      { type: 'try_on', productId: 'lip-velvet-007', daysAgo: 4 },
      { type: 'try_on', productId: 'lip-velvet-007', daysAgo: 3 },
      { type: 'view', productId: 'lip-velvet-012', daysAgo: 3 },
    ],
  },
  {
    id: 'zeynep',
    name: 'Zeynep',
    summary: 'Order with mascara delivered a week ago',
    consent: true,
    orders: [
      {
        id: 'MV-10482',
        placedDaysAgo: 10,
        deliveredDaysAgo: 7,
        items: ['eye-mascara-vol', 'face-blush-petal'],
      },
    ],
    events: [{ type: 'view', productId: 'eye-mascara-vol', daysAgo: 11 }],
  },
  {
    id: 'elif',
    name: 'Elif',
    summary: 'Bought a day cream three weeks ago, no toner in her routine',
    consent: true,
    orders: [{ id: 'MV-10405', placedDaysAgo: 24, deliveredDaysAgo: 21, items: ['skin-cream-hydra'] }],
    events: [{ type: 'view', productId: 'skin-cream-hydra', daysAgo: 25 }],
  },
  {
    id: 'derya',
    name: 'Derya',
    summary: 'Last foundation order was six months ago',
    consent: true,
    orders: [{ id: 'MV-09120', placedDaysAgo: 186, deliveredDaysAgo: 183, items: ['face-found-n120'] }],
    events: [],
    impressions: [{ caseId: 'replenishment', daysAgo: 12 }],
  },
  {
    id: 'selin',
    name: 'Selin',
    summary: 'Looked at Petal blush four times this week, removed it from the bag',
    consent: true,
    orders: [],
    events: [
      { type: 'view', productId: 'face-blush-petal', daysAgo: 6 },
      { type: 'view', productId: 'face-blush-petal', daysAgo: 4 },
      { type: 'add_to_cart', productId: 'face-blush-petal', daysAgo: 4 },
      { type: 'remove_from_cart', productId: 'face-blush-petal', daysAgo: 4 },
      { type: 'view', productId: 'face-blush-petal', daysAgo: 2 },
      { type: 'view', productId: 'face-blush-petal', daysAgo: 1 },
    ],
  },
  {
    id: 'merve',
    name: 'Merve',
    summary: 'Rich history, but personalisation is switched off',
    consent: false,
    orders: [{ id: 'MV-10150', placedDaysAgo: 30, deliveredDaysAgo: 27, items: ['eye-mascara-vol'] }],
    events: [{ type: 'try_on', productId: 'lip-velvet-021', daysAgo: 2 }],
  },
  {
    id: 'guest',
    name: 'Guest',
    summary: 'First visit, no history',
    consent: true,
    orders: [],
    events: [],
  },
]
