import type { Lang } from '../engine/types'

/** Language marker: the flag of the language, 20 × 14, coloured by design-system tokens. */
export function Flag({ lang }: { lang: Lang }) {
  return lang === 'tr' ? (
    <svg className="flag" viewBox="0 0 30 20" role="img" aria-label="Turkish">
      <rect className="flag__tr-red" width="30" height="20" />
      <circle className="flag__white" cx="11" cy="10" r="5" />
      <circle className="flag__tr-red" cx="12.25" cy="10" r="4" />
      <path className="flag__white" d="M15.4 10l3.2-1.05-1.98 2.72V8.33l1.98 2.72z" />
    </svg>
  ) : (
    <svg className="flag" viewBox="0 0 60 40" role="img" aria-label="English">
      <rect className="flag__gb-blue" width="60" height="40" />
      <path className="flag__white-stroke" d="M0 0l60 40M60 0L0 40" strokeWidth="8" />
      <path className="flag__gb-red-stroke" d="M0 0l60 40M60 0L0 40" strokeWidth="3" />
      <path className="flag__white-stroke" d="M30 0v40M0 20h60" strokeWidth="12" />
      <path className="flag__gb-red-stroke" d="M30 0v40M0 20h60" strokeWidth="7" />
    </svg>
  )
}
