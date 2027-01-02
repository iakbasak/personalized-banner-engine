import type { CaseRule } from '../engine/types'

/** Default case configuration. Editable at runtime in Admin → Cases. */
export const defaultRules: CaseRule[] = [
  {
    id: 'tried_not_bought',
    name: 'Tried on, didn’t buy',
    description: 'Shopper used virtual try-on for a shade and has not bought it. Bring the exact shade back when they return to the category.',
    enabled: true,
    priority: 90,
    placements: ['home', 'lips', 'eyes', 'face'],
    layout: 'spotlight',
    cooldownDays: 7,
    params: { minDays: 1, maxDays: 14 },
  },
  {
    id: 'post_delivery_complement',
    name: 'Complete the look',
    description: 'An order was delivered recently. Suggest the product that pairs with something in it, e.g. mascara → eyeliner.',
    enabled: true,
    priority: 70,
    placements: ['home', 'lips', 'eyes', 'face'],
    layout: 'pair',
    cooldownDays: 14,
    params: { minDaysAfterDelivery: 3, maxDaysAfterDelivery: 21 },
  },
  {
    id: 'routine_gap',
    name: 'Next step in the routine',
    description: 'Shopper owns one skincare step but is missing the step before it, e.g. day cream without toner.',
    enabled: true,
    priority: 60,
    placements: ['home', 'skincare'],
    layout: 'pair',
    cooldownDays: 14,
    params: { minDaysAfterDelivery: 7, maxDaysAfterDelivery: 60 },
  },
  {
    id: 'replenishment',
    name: 'Running low',
    description: 'Time since purchase is close to the product’s typical lifespan. Offer the same shade again so they don’t have to search.',
    enabled: true,
    priority: 80,
    placements: ['home', 'face', 'skincare', 'eyes', 'lips'],
    layout: 'refill',
    cooldownDays: 10,
    params: { lifespanShare: 90, maxOverdueDays: 120 },
  },
  {
    id: 'browse_abandon',
    name: 'Keeps coming back to it',
    description: 'Shopper viewed the same product several times in a short window without buying.',
    enabled: true,
    priority: 50,
    placements: ['home', 'lips', 'eyes', 'face', 'skincare'],
    layout: 'spotlight',
    cooldownDays: 5,
    params: { minViews: 3, windowDays: 7 },
  },
]

/** Human labels for rule params, used by the admin editor. */
export const paramLabels: Record<string, { label: string; unit: string; min?: number; max: number }> = {
  minDays: { label: 'Earliest after try-on', unit: 'days', max: 90 },
  maxDays: { label: 'Latest after try-on', unit: 'days', max: 90 },
  minDaysAfterDelivery: { label: 'Earliest after delivery', unit: 'days', max: 180 },
  maxDaysAfterDelivery: { label: 'Latest after delivery', unit: 'days', max: 180 },
  lifespanShare: { label: 'Show at lifespan', unit: '%', max: 100 },
  maxOverdueDays: { label: 'Stop when overdue by', unit: 'days', max: 365 },
  minViews: { label: 'Minimum views', unit: 'views', min: 1, max: 50 },
  windowDays: { label: 'Within the last', unit: 'days', min: 1, max: 90 },
}
