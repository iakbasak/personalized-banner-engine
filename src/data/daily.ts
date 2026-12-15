import type { CaseType } from '../engine/types'
import { metrics } from './metrics'

/**
 * Simulated daily results, derived from the 28-day figures in metrics.ts so the
 * two always agree in scale. Every day is seeded by its date, so a given day
 * shows the same numbers on every visit. Illustrative, not real store data.
 */
export interface Day {
  date: Date
  impressions: number
  clicks: number
  orders: number
  revenue: number
  holdoutImpressions: number
  holdoutClicks: number
  holdoutOrders: number
}

export type RangeId = 'last7' | 'last28' | 'month' | 'last90'
export const ranges: { id: RangeId; label: string }[] = [
  { id: 'last7', label: 'Last 7 days' },
  { id: 'last28', label: 'Last 28 days' },
  { id: 'month', label: 'This month' },
  { id: 'last90', label: 'Last 90 days' },
]

const DAY = 86_400_000
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

function rng(seed: number) {
  // mulberry32
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const caseIds = Object.keys(metrics) as CaseType[]

/** One case on one day. */
export function dayFor(caseId: CaseType, date: Date): Day {
  const m = metrics[caseId]
  const dayNo = Math.floor(startOfDay(date).getTime() / DAY)
  const r = rng(dayNo * 31 + caseIds.indexOf(caseId) * 7919)
  const dow = date.getDay()
  const weekly = dow === 0 || dow === 6 ? 1.18 : dow === 1 ? 0.92 : 1
  const noise = () => 0.88 + r() * 0.24
  const impressions = Math.round((m.impressions / 28) * weekly * noise())
  const ctr = (m.ctr / 100) * noise()
  const clicks = Math.round(impressions * ctr)
  const orders = Math.round(impressions * (m.conversion / 100) * noise())
  const revenue = Math.round((m.revenue / 28) * weekly * noise())
  const holdoutImpressions = Math.round(impressions / 9)
  // Holdout counts are small per day, so keep them as expected values rather than rounding to whole clicks.
  const holdoutClicks = holdoutImpressions * (m.holdoutCtr / 100) * noise()
  const holdoutOrders = holdoutImpressions * (m.holdoutConversion / 100) * noise()
  return { date: startOfDay(date), impressions, clicks, orders, revenue, holdoutImpressions, holdoutClicks, holdoutOrders }
}

export function rangeDates(id: RangeId, today = new Date()): { from: Date; to: Date; days: number } {
  const to = startOfDay(today)
  const days = id === 'last7' ? 7 : id === 'last28' ? 28 : id === 'last90' ? 90 : to.getDate()
  return { from: new Date(to.getTime() - (days - 1) * DAY), to, days }
}

/** The same number of days immediately before a range, for comparison. */
export function previousRange(r: { from: Date; days: number }) {
  const to = new Date(r.from.getTime() - DAY)
  return { from: new Date(to.getTime() - (r.days - 1) * DAY), to, days: r.days }
}

export function daysIn(r: { from: Date; days: number }) {
  return Array.from({ length: r.days }, (_, i) => new Date(r.from.getTime() + i * DAY))
}

export interface Totals extends Omit<Day, 'date'> {}
const zero = (): Totals => ({ impressions: 0, clicks: 0, orders: 0, revenue: 0, holdoutImpressions: 0, holdoutClicks: 0, holdoutOrders: 0 })

export function sum(caseIdsToSum: CaseType[], r: { from: Date; days: number }): Totals {
  const t = zero()
  for (const d of daysIn(r))
    for (const c of caseIdsToSum) {
      const x = dayFor(c, d)
      t.impressions += x.impressions
      t.clicks += x.clicks
      t.orders += x.orders
      t.revenue += x.revenue
      t.holdoutImpressions += x.holdoutImpressions
      t.holdoutClicks += x.holdoutClicks
      t.holdoutOrders += x.holdoutOrders
    }
  return t
}

/** Per-day totals across cases, for the trend chart. */
export function series(caseIdsToSum: CaseType[], r: { from: Date; days: number }) {
  return daysIn(r).map((d) => {
    const t = sum(caseIdsToSum, { from: d, days: 1 })
    return { date: d, ctr: (t.clicks / t.impressions) * 100, holdoutCtr: (t.holdoutClicks / t.holdoutImpressions) * 100 }
  })
}

export const pct = (a: number, b: number) => (b ? (a / b) * 100 : 0)
export const allCases = caseIds
