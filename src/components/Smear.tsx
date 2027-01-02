import { textureFor } from '../data/shades'
import type { Product } from '../engine/types'

interface SmearProps {
  product: Product
  hex: string
  /** So near that it fills its frame. */
  close?: boolean
}

/** The make-up spread out in one shade. A picture: the shade's name must stand near it in text. Guideline: design/components/ShadePicker.md. */
export function Smear({ product, hex, close = false }: SmearProps) {
  const t = textureFor(product)
  if (close) return <span className="smear smear--close" aria-hidden="true" style={{ background: `url(${t.close}) center / cover no-repeat, ${hex}` }} />
  return <span className="smear" aria-hidden="true" style={{ background: `url(${t.light}) center / contain no-repeat, ${hex}`, maskImage: `url(${t.shape})` }} />
}
