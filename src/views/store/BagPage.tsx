import { Button } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { LineItem } from '../../components/LineItem'
import { s } from '../../data/productText'
import { fromBag, shadeImage } from '../../data/shades'
import { t, usd } from '../../data/storeText'
import type { Lang } from '../../engine/types'

interface BagPageProps {
  /** One key for each piece, as inShade writes it. */
  bag: string[]
  lang: Lang
  store: string
  onRemove: (key: string) => void
  onShop: () => void
}

export function BagPage({ bag, lang, store, onRemove, onShop }: BagPageProps) {
  const items = [...new Set(bag)].map((key) => ({ key, ...fromBag(key), n: bag.filter((x) => x === key).length }))
  return (
    <section className="wrap store-page">
      <h1 className="store-page__title" tabIndex={-1}>
        {s.bag[lang]}
      </h1>
      {!items.length ? (
        <EmptyState
          title={s.bagEmpty[lang]}
          action={
            <Button variant="quiet" onClick={onShop}>
              {t.shopAll[lang]}
            </Button>
          }
        >
          {s.bagEmptyText[lang]}
        </EmptyState>
      ) : (
        <>
          <ul>
            {items.map(({ key, p, shade, name, n }) => (
              <LineItem
                key={key}
                product={p}
                image={shadeImage(p, shade)}
                href={`${store}/p/${p.id}`}
                note={`${name}${n > 1 ? `, ${s.quantity[lang].toLocaleLowerCase(lang)} ${n}` : ''}`}
                price={usd(p.price * n)}
                action={
                  <Button variant="quiet" onClick={() => onRemove(key)} aria-label={`${s.remove[lang]}: ${p.title}, ${name}`}>
                    {s.remove[lang]}
                  </Button>
                }
              />
            ))}
          </ul>
          <p className="store-page__total">
            <span>{s.total[lang]}</span>
            <strong>{usd(items.reduce((sum, { p, n }) => sum + p.price * n, 0))}</strong>
          </p>
          <p className="store-page__note">{s.noCheckout[lang]}</p>
        </>
      )}
    </section>
  )
}
