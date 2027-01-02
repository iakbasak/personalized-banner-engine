import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import type { CaseRule, CopyEntry, Lang, PageContext, Shopper } from '../engine/types'

export type View = 'store' | 'admin' | 'system'
export type AdminTab = 'overview' | 'cases' | 'copy' | 'preview'

export interface Route {
  view: View
  shopperId: string
  page: PageContext
  /** A store page that isn't a list: a product (p/<id>), bag, account or quiz. */
  sub: string | null
  tab: AdminTab
  /** The design system's page, such as button, and the section a link leads to. */
  doc: string
  section: string
}

export interface Store extends Route {
  go: (r: Partial<Route>) => void
  lang: Lang
  setLang: (l: Lang) => void
  rules: CaseRule[]
  updateRule: (id: CaseRule['id'], patch: Partial<CaseRule>) => void
  setRules: Dispatch<SetStateAction<CaseRule[]>>
  copy: CopyEntry[]
  setCopy: Dispatch<SetStateAction<CopyEntry[]>>
  shoppers: Shopper[]
  setConsent: (shopperId: string, consent: boolean) => void
  /** Product ids in the bag, in the order they were added. */
  bag: string[]
  addToBag: (productIds: string[]) => void
  showTrace: boolean
  setShowTrace: (v: boolean) => void
  /** Takes every piece of a product out of the bag. */
  removeFromBag: (productId: string) => void
  resetAll: () => void
  isDirty: boolean
}

export const Ctx = createContext<Store | null>(null)

/** The demo's state: route, rules, copy library and shoppers. Use inside StoreProvider. */
export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside StoreProvider')
  return s
}
