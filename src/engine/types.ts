export type Category = 'lips' | 'eyes' | 'face' | 'skincare'
export type PageContext = 'home' | Category
export type Lang = 'tr' | 'en'

export interface Product {
  id: string
  handle: string
  title: string
  category: Category
  kind: string
  routineStep?: number
  shade: { name: string; hex: string }
  /** Optional banner colour for near-black shades (mascara, liner). */
  mood?: string
  price: number
  /** Price before a reduction; shown struck through. Comes from the price feed, never from banner copy. */
  compareAt?: number
  lifespanDays: number
  claims: string[]
  claimsTr: string[]
  complements: string[]
  tryOn: boolean
}

export type ShopperEvent =
  | { type: 'view'; productId: string; daysAgo: number }
  | { type: 'try_on'; productId: string; daysAgo: number }
  | { type: 'add_to_cart'; productId: string; daysAgo: number }
  | { type: 'remove_from_cart'; productId: string; daysAgo: number }

export interface Order {
  id: string
  placedDaysAgo: number
  deliveredDaysAgo: number | null
  items: string[]
}

export interface Shopper {
  id: string
  name: string
  summary: string
  /** KVKK / GDPR: shopper allowed personalised content. */
  consent: boolean
  orders: Order[]
  events: ShopperEvent[]
  /** Past banner impressions, used for cooldowns. */
  impressions?: { caseId: CaseType; daysAgo: number }[]
}

export type CaseType = 'tried_not_bought' | 'post_delivery_complement' | 'routine_gap' | 'replenishment' | 'browse_abandon'

export type BannerLayout = 'spotlight' | 'pair' | 'refill'

export interface CaseRule {
  id: CaseType
  name: string
  description: string
  enabled: boolean
  /** Higher wins when several cases match on the same page. */
  priority: number
  /** Pages where this case may appear. */
  placements: PageContext[]
  layout: BannerLayout
  /** Don't show the same case to the same shopper again within N days. */
  cooldownDays: number
  params: Record<string, number>
}

export interface CaseMatch {
  caseId: CaseType
  productId: string
  /** The product the shopper already owns or tried, for pair layouts and explanations. */
  anchorProductId?: string
  /** Facts the engine relied on. Shown in "Why am I seeing this?" and passed to the copy model. */
  facts: Record<string, string | number>
}

export type TraceStatus = 'selected' | 'matched' | 'no-signal' | 'not-on-this-page' | 'cooling-down' | 'disabled' | 'no-consent'

export interface TraceEntry {
  caseId: CaseType
  status: TraceStatus
  detail: string
  match?: CaseMatch
}

export interface Decision {
  match: CaseMatch | null
  rule: CaseRule | null
  trace: TraceEntry[]
}

export interface CopyVariant {
  id: string
  lang: Lang
  headline: string
  body: string
  cta: string
  /** approved = live. paused = was live, taken offline by a person; can go live again. */
  status: 'approved' | 'pending' | 'paused' | 'rejected'
  source: 'claude' | 'template' | 'human'
}

export interface CopyEntry {
  /** `${caseId}:${productId}` */
  key: string
  variants: CopyVariant[]
}
