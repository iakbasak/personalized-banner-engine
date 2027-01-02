import type { Ref } from 'react'
import { Icon } from './Icon'

interface QuizQuestionProps {
  /** "Question 2 of 4". */
  step: string
  /** How much is behind, from 0 to 1. */
  progress: number
  title: string
  titleRef?: Ref<HTMLHeadingElement>
  /** Two to four short answers. A press answers and goes on. */
  options: { id: string; label: string }[]
  /** The answer given before, when the shopper comes back. */
  value?: string
  onAnswer: (id: string) => void
  back?: { label: string; onClick: () => void }
}

/** One question on a page of its own. Guideline: design/components/QuizQuestion.md. */
export function QuizQuestion({ step, progress, title, titleRef, options, value, onAnswer, back }: QuizQuestionProps) {
  return (
    <section className="wrap">
      <div className="ask">
        <p className="eyebrow">{step}</p>
        <div className="ask__bar" aria-hidden="true">
          <i style={{ width: `${progress * 100}%` }} />
        </div>
        <h1 className="ask__title" ref={titleRef} tabIndex={-1}>
          {title}
        </h1>
        <div className="ask__options">
          {options.map((o) => (
            <button key={o.id} className="ask__option" aria-pressed={value === undefined ? undefined : o.id === value} onClick={() => onAnswer(o.id)}>
              {o.label}
            </button>
          ))}
        </div>
        {back && (
          <button className="ask__back" onClick={back.onClick}>
            <Icon d="M15 6l-6 6 6 6" size={16} />
            {back.label}
          </button>
        )}
      </div>
    </section>
  )
}
