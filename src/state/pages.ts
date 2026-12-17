import type { Lang, PageContext } from '../engine/types'

/** Every page a banner can appear on, in navigation order. */
export const PAGES: PageContext[] = ['home', 'lips', 'eyes', 'face', 'skincare']

export const pageLabels: Record<PageContext, Record<Lang, string>> = {
  home: { tr: 'Anasayfa', en: 'Home' },
  lips: { tr: 'Dudak', en: 'Lips' },
  eyes: { tr: 'Göz', en: 'Eyes' },
  face: { tr: 'Yüz', en: 'Face' },
  skincare: { tr: 'Hazırlık & sabitleme', en: 'Prep & set' },
}
