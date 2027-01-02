import { Button } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { LineItem } from '../../components/LineItem'
import { productById, productImage } from '../../data/catalog'
import { s } from '../../data/productText'
import { t } from '../../data/storeText'
import type { Lang, Shopper } from '../../engine/types'

interface AccountPageProps {
  shopper: Shopper
  lang: Lang
  store: string
  onAdd: (productIds: string[]) => void
  onConsent: (on: boolean) => void
}

const date = (daysAgo: number, lang: Lang) => new Date(Date.now() - daysAgo * 86_400_000).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { month: 'long', day: 'numeric' })

export function AccountPage({ shopper, lang, store, onAdd, onConsent }: AccountPageProps) {
  const guest = shopper.id === 'guest'
  return (
    <section className="wrap store-page">
      <h1 className="store-page__title" tabIndex={-1}>
        {guest ? s.hello[lang] : `${s.hello[lang]}, ${shopper.name}`}
      </h1>
      <h2 className="store-page__head">{s.orders[lang]}</h2>
      {!shopper.orders.length ? (
        <EmptyState>{s.noOrders[lang]}</EmptyState>
      ) : (
        <ul>
          {shopper.orders.flatMap((o) =>
            o.items.map((id) => (
              <LineItem
                key={o.id + id}
                product={productById.get(id)!}
                image={productImage(id)}
                href={`${store}/p/${id}`}
                note={`${s.delivered[lang]} ${date(o.deliveredDaysAgo ?? o.placedDaysAgo, lang)}`}
                action={
                  <Button variant="quiet" onClick={() => onAdd([id])} aria-label={`${s.again[lang]}: ${productById.get(id)!.title}`}>
                    {s.again[lang]}
                  </Button>
                }
              />
            )),
          )}
        </ul>
      )}
      <h2 className="store-page__head">{s.privacy[lang]}</h2>
      <p className="store-page__text">{guest ? s.privacyGuest[lang] : shopper.consent ? s.privacyOn[lang] : s.privacyOff[lang]}</p>
      {!guest && (
        <Button variant="quiet" onClick={() => onConsent(!shopper.consent)}>
          {shopper.consent ? t.turnOff[lang] : t.turnOn[lang]}
        </Button>
      )}
    </section>
  )
}
