import { productById } from '../data/catalog'
import type { CaseMatch, Lang } from '../engine/types'

/** Shopper-facing reason, in plain words. Honest about the signal, never alarming. */
export function explain(match: CaseMatch, lang: Lang): string {
  const p = productById.get(match.productId)
  const a = match.anchorProductId ? productById.get(match.anchorProductId) : undefined
  const f = match.facts
  const tr = lang === 'tr'
  switch (match.caseId) {
    case 'tried_not_bought':
      return tr
        ? `${p?.shade.name} tonunu sanal makyajda denediğin için gösteriyoruz.`
        : `You tried ${p?.shade.name} in virtual try-on.`
    case 'post_delivery_complement':
      return tr
        ? `Son siparişindeki ${a?.title} ile birlikte kullanıldığı için.`
        : `It pairs with the ${a?.title} from your last order.`
    case 'routine_gap':
      return tr
        ? `${a?.title} kullanan bir rutinin ${p?.shade.name.toLowerCase()} adımı olduğu için.`
        : `It’s the ${p?.shade.name.toLowerCase()} step in a routine that uses ${a?.title}.`
    case 'replenishment':
      return tr
        ? `Bu ürünü ${f.daysSincePurchase} gün önce aldın; genelde ${f.lifespanDays} gün kadar yeter.`
        : `You bought this ${f.daysSincePurchase} days ago; it usually lasts about ${f.lifespanDays} days.`
    case 'browse_abandon':
      return tr ? 'Bu ürüne son günlerde birkaç kez göz attığın için.' : 'You’ve looked at this a few times recently.'
  }
}
