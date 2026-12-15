import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { copyLibrary as defaultCopy } from '../data/copy'
import { defaultRules } from '../data/rules'
import { shoppers as defaultShoppers } from '../data/shoppers'
import type { CaseRule, CopyEntry, Lang, PageContext, Shopper } from '../engine/types'

export type View = 'store' | 'admin'
export type AdminTab = 'overview' | 'cases' | 'copy' | 'preview'

interface Route {
  view: View
  shopperId: string
  page: PageContext
  tab: AdminTab
}

const PAGES: PageContext[] = ['home', 'lips', 'eyes', 'face', 'skincare']
const TABS: AdminTab[] = ['overview', 'cases', 'copy', 'preview']

/** #/store/emma/lips  ·  #/admin/cases */
function parseHash(): Route {
  const [view, a, b] = location.hash.replace(/^#\/?/, '').split('/')
  const base: Route = { view: 'store', shopperId: 'emma', page: 'lips', tab: 'overview' }
  if (view === 'admin') return { ...base, view: 'admin', tab: TABS.includes(a as AdminTab) ? (a as AdminTab) : 'overview' }
  return {
    ...base,
    shopperId: defaultShoppers.some((s) => s.id === a) ? a : base.shopperId,
    page: PAGES.includes(b as PageContext) ? (b as PageContext) : base.page,
  }
}

/** Browser storage can be unavailable (private mode, sandboxed frames). Never let it break the demo. */
function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore */
  }
}

interface Store extends Route {
  go: (r: Partial<Route>) => void
  lang: Lang
  setLang: (l: Lang) => void
  rules: CaseRule[]
  updateRule: (id: CaseRule['id'], patch: Partial<CaseRule>) => void
  copy: CopyEntry[]
  setCopy: (next: CopyEntry[]) => void
  shoppers: Shopper[]
  setConsent: (shopperId: string, consent: boolean) => void
  showTrace: boolean
  setShowTrace: (v: boolean) => void
  resetAll: () => void
  isDirty: boolean
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>(parseHash)
  // The demo runs in English only; the engine and copy still carry Turkish.
  const lang: Lang = 'en'
  const setLang = (_l: Lang) => {}
  const [rules, setRules] = useState<CaseRule[]>(() => load('mv.rules', defaultRules))
  const [copy, setCopy] = useState<CopyEntry[]>(() => load('mv.copy', defaultCopy))
  const [consent, setConsentMap] = useState<Record<string, boolean>>(() => load('mv.consent', {}))
  const [showTrace, setShowTrace] = useState(() => load('mv.trace.open', false))

  useEffect(() => {
    const onHash = () => setRoute(parseHash())
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => save('mv.rules', rules), [rules])
  useEffect(() => save('mv.copy', copy), [copy])
  useEffect(() => save('mv.consent', consent), [consent])
  useEffect(() => save('mv.trace.open', showTrace), [showTrace])

  const go = useCallback(
    (patch: Partial<Route>) => {
      const r = { ...route, ...patch }
      location.hash = r.view === 'admin' ? `/admin/${r.tab}` : `/store/${r.shopperId}/${r.page}`
    },
    [route],
  )

  const shoppers = useMemo(
    () => defaultShoppers.map((s) => (s.id in consent ? { ...s, consent: consent[s.id] } : s)),
    [consent],
  )

  const value: Store = {
    ...route,
    go,
    lang,
    setLang,
    rules,
    updateRule: (id, patch) => setRules((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r))),
    copy,
    setCopy,
    shoppers,
    setConsent: (id, v) => setConsentMap((m) => ({ ...m, [id]: v })),
    showTrace,
    setShowTrace,
    resetAll: () => {
      setRules(defaultRules)
      setCopy(defaultCopy)
      setConsentMap({})
    },
    isDirty:
      JSON.stringify(rules) !== JSON.stringify(defaultRules) ||
      JSON.stringify(copy) !== JSON.stringify(defaultCopy) ||
      Object.keys(consent).length > 0,
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside StoreProvider')
  return s
}

export const pageLabels: Record<PageContext, Record<Lang, string>> = {
  home: { tr: 'Anasayfa', en: 'Home' },
  lips: { tr: 'Dudak', en: 'Lips' },
  eyes: { tr: 'Göz', en: 'Eyes' },
  face: { tr: 'Yüz', en: 'Face' },
  skincare: { tr: 'Hazırlık & sabitleme', en: 'Prep & set' },
}
export { PAGES }
