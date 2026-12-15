import { productById } from '../data/catalog'
import type { CaseMatch, CaseRule, Lang } from '../engine/types'

/**
 * Shopper-facing reason for a banner, in plain words: what we saw, why that
 * leads to this suggestion, and what happens next. Honest about the signal,
 * never alarming, never more detail than the shopper already knows.
 */
export function explain(match: CaseMatch, lang: Lang): { reason: string; detail: string } {
  const p = productById.get(match.productId)
  const a = match.anchorProductId ? productById.get(match.anchorProductId) : undefined
  const f = match.facts
  const tr = lang === 'tr'
  const days = (n: unknown) => (tr ? `${n} gün önce` : Number(n) === 1 ? '1 day ago' : `${n} days ago`)

  switch (match.caseId) {
    case 'tried_not_bought':
      return tr
        ? {
            reason: `${p?.shade.name} tonunu ${days(f.lastTriedDaysAgo)} sanal makyajda denedin ve henüz sepetine eklemedin.`,
            detail: 'Denediğin bir tonu birkaç gün sonra bir kez hatırlatıyoruz; aradığında kolayca bulabilesin diye. Satın aldığında bu banner kalkar.',
          }
        : {
            reason: `You tried ${p?.shade.name} in virtual try-on ${days(f.lastTriedDaysAgo)} and haven’t added it to your bag yet.`,
            detail: 'We bring a shade you tried back once, a few days later, so it’s easy to find again. Once you buy it, this banner goes away.',
          }
    case 'post_delivery_complement':
      return tr
        ? {
            reason: `${a?.title} içeren siparişin ${days(f.deliveredDaysAgo)} teslim edildi.`,
            detail: `${p?.title} onunla birlikte kullanılmak için tasarlandı ve sende henüz yok. Her sipariş için, teslimattan birkaç gün sonra tek bir eşleşme öneriyoruz.`,
          }
        : {
            reason: `Your order with ${a?.title} was delivered ${days(f.deliveredDaysAgo)}.`,
            detail: `${p?.title} is made to go with it, and you don’t have it yet. We suggest one pairing per order, a few days after it arrives.`,
          }
    case 'routine_gap':
      return tr
        ? {
            reason: `${days(f.deliveredDaysAgo)} teslim alınan siparişinde ${a?.title} vardı.`,
            detail: `${p?.title}, aynı rutinde ondan sonra gelen adım ve siparişlerinde henüz yok. Rutinin eksik adımını yalnızca bir kez gösteriyoruz.`,
          }
        : {
            reason: `Your order ${days(f.deliveredDaysAgo)} included ${a?.title}.`,
            detail: `${p?.title} is the step that comes after it in the same routine, and it isn’t in your orders yet. We only point out a missing step once.`,
          }
    case 'replenishment':
      return tr
        ? {
            reason: `${p?.title} ${p?.shade.name} ürününü ${days(f.daysSincePurchase)} aldın; genelde yaklaşık ${f.lifespanDays} gün yeter.`,
            detail: 'Bitmek üzere olabilir. Banner birebir aynı tonu gösterir, böylece yeniden sipariş vermek tek dokunuş sürer.',
          }
        : {
            reason: `You bought ${p?.title} in ${p?.shade.name} ${days(f.daysSincePurchase)}, and it usually lasts about ${f.lifespanDays} days.`,
            detail: 'You may be running low. The banner shows exactly the same shade, so reordering takes one tap.',
          }
    case 'browse_abandon':
      return tr
        ? {
            reason: 'Son bir hafta içinde bu ürüne birkaç kez göz attın.',
            detail: 'Hâlâ karar veriyorsan diye bir kez daha gösteriyoruz. Gezinme geçmişin Mavera’da kalır ve kimseyle paylaşılmaz.',
          }
        : {
            reason: 'You’ve looked at this product a few times in the last week.',
            detail: 'We show it once more in case you’re still deciding. Your browsing stays on Mavera and isn’t shared with anyone.',
          }
  }
}

/** The lines every explanation ends with: what data is used, and how long the banner rests. */
export function explainFooter(rule: CaseRule | null, lang: Lang) {
  const tr = lang === 'tr'
  const data = tr
    ? 'Yalnızca Mavera’daki hareketlerini kullanıyoruz: siparişler, sanal denemeler ve baktığın ürünler. Sanal deneme kamera görüntüleri kullanılmaz.'
    : 'We only use what you do on Mavera: orders, try-ons and the products you view. Camera images from try-on aren’t used.'
  if (!rule) return data
  const rest = tr
    ? ` Bu banner gösterildikten sonra ${rule.cooldownDays} gün aynı sebeple tekrar çıkmaz.`
    : ` After it’s shown, this banner won’t come back for the same reason for ${rule.cooldownDays} days.`
  return data + rest
}
