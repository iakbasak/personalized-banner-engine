import type { ReactNode } from 'react'
import type { Product } from '../engine/types'

interface LineItemProps {
  product: Product
  /** Its picture in the shade they have. */
  image: string
  href: string
  /** One muted line under the name: the shade, the quantity, when it arrived. */
  note: string
  price?: string
  /** One quiet Button. */
  action?: ReactNode
}

/** One product in a list of things the shopper has: the bag, an order. Guideline: design/components/LineItem.md. */
export function LineItem({ product: p, image, href, note, price, action }: LineItemProps) {
  return (
    <li className="line-item">
      <span className="line-item__media">
        <img src={image} alt="" />
      </span>
      <span className="line-item__text">
        <a href={href}>{p.title}</a>
        <small>{note}</small>
      </span>
      {price && <span className="line-item__price">{price}</span>}
      {action}
    </li>
  )
}
