import type { ReactNode } from 'react'

interface AccordionProps {
  /** Two or more. The first is open: it answers what most people look for. */
  sections: { id: string; title: string; content: ReactNode }[]
}

/** Sections a shopper opens one by one, each with its title always in view. Guideline: design/components/Accordion.md. */
export function Accordion({ sections }: AccordionProps) {
  return (
    <div className="accordion">
      {sections.map((s, i) => (
        <details key={s.id} className="accordion__item" open={i === 0}>
          <summary className="accordion__title">
            {s.title}
            <svg className="accordion__mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
              <path d="M5 12h14" />
              <path className="accordion__upright" d="M12 5v14" />
            </svg>
          </summary>
          <div className="accordion__content">{s.content}</div>
        </details>
      ))}
    </div>
  )
}
