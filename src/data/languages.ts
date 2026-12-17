import type { Lang } from '../engine/types'

/** Every language the copy library carries, in display order. */
export const LANGS: Lang[] = ['en', 'tr']

export const langName = (l: Lang) => (l === 'tr' ? 'Turkish' : 'English')
