import type { CSSProperties } from 'react'
import { textureFor } from '../data/shades'
import type { Product } from '../engine/types'

/** The make-up spread out in one shade. A picture: the shade's name must stand near it in text. */
export function Smear({ product, hex }: { product: Product; hex: string }) {
  const { light, shape } = textureFor(product)
  return <span className="smear" aria-hidden="true" style={{ background: `url(${light}) center / contain no-repeat, ${hex}`, maskImage: `url(${shape})` } as CSSProperties} />
}
