import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { ProductGrid } from '../../components/ProductCard'
import { QuizQuestion } from '../../components/QuizQuestion'
import { products } from '../../data/catalog'
import { s } from '../../data/productText'
import { matchShades, questions, type Answers } from '../../engine/shadeQuiz'
import type { Lang } from '../../engine/types'

export function QuizPage({ lang, store, onAdd }: { lang: Lang; store: string; onAdd: (productIds: string[]) => void }) {
  const [at, setAt] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const title = useRef<HTMLHeadingElement>(null)
  // Each step is a new page to a screen reader
  useEffect(() => title.current?.focus({ preventScroll: true }), [at])

  const q = questions[at]
  if (q)
    return (
      <QuizQuestion
        key={q.id}
        titleRef={title}
        step={`${s.question[lang]} ${at + 1} ${s.of[lang]} ${questions.length}`}
        progress={at / questions.length}
        title={q.title[lang]}
        options={q.options.map((o) => ({ id: o.id, label: o.label[lang] }))}
        value={answers[q.id]}
        onAnswer={(id) => {
          setAnswers((a) => ({ ...a, [q.id]: id }))
          setAt(at + 1)
        }}
        back={at > 0 ? { label: s.back[lang], onClick: () => setAt(at - 1) } : undefined}
      />
    )

  const said = questions.map((x) => x.options.find((o) => o.id === answers[x.id])!.label[lang])
  return (
    <div className="quiz-result">
      <section className="wrap store-page">
        <h1 className="store-page__title" ref={title} tabIndex={-1}>
          {s.result[lang]}
        </h1>
        <p className="store-page__text">
          {s.youSaid[lang]}: {said.join(', ').toLocaleLowerCase(lang)}.
        </p>
        <Button
          variant="quiet"
          onClick={() => {
            setAnswers({})
            setAt(0)
          }}
        >
          {s.restart[lang]}
        </Button>
      </section>
      <ProductGrid list={matchShades(products, answers)} lang={lang} onAdd={(id) => onAdd([id])} productHref={(id) => `${store}/p/${id}`} />
    </div>
  )
}
