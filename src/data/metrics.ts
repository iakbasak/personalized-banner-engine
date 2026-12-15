import type { CaseType } from '../engine/types'

/**
 * Simulated 28-day results. Each case is compared with a 10% holdout that saw
 * the editorial banner instead, which is how uplift would be measured in production.
 * These numbers are illustrative, not real store data.
 */
export interface CaseMetrics {
  impressions: number
  ctr: number
  holdoutCtr: number
  conversion: number
  holdoutConversion: number
  revenue: number
}

export const metrics: Record<CaseType, CaseMetrics> = {
  tried_not_bought: { impressions: 18420, ctr: 6.8, holdoutCtr: 2.1, conversion: 3.9, holdoutConversion: 1.2, revenue: 182300 },
  post_delivery_complement: { impressions: 26110, ctr: 4.6, holdoutCtr: 2.0, conversion: 2.4, holdoutConversion: 1.1, revenue: 141900 },
  routine_gap: { impressions: 9870, ctr: 4.1, holdoutCtr: 1.9, conversion: 2.2, holdoutConversion: 1.0, revenue: 58400 },
  replenishment: { impressions: 14260, ctr: 7.4, holdoutCtr: 2.2, conversion: 5.1, holdoutConversion: 1.6, revenue: 247800 },
  browse_abandon: { impressions: 31540, ctr: 3.2, holdoutCtr: 2.0, conversion: 1.4, holdoutConversion: 1.1, revenue: 76500 },
}

export const editorialBaseline = { impressions: 412900, ctr: 1.9, conversion: 1.0 }
