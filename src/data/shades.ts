import cream from '../assets/textures/cream.webp'
import creamClose from '../assets/textures/cream-close.webp'
import creamShape from '../assets/textures/cream-shape.webp'
import liquid from '../assets/textures/liquid.webp'
import liquidClose from '../assets/textures/liquid-close.webp'
import liquidShape from '../assets/textures/liquid-shape.webp'
import powder from '../assets/textures/powder.webp'
import powderClose from '../assets/textures/powder-close.webp'
import powderShape from '../assets/textures/powder-shape.webp'
import type { Lang, Product } from '../engine/types'
import { productById, productImage } from './catalog'
import families from './shades.json'

export interface Shade {
  id: string
  name: string
  hex: string
  /** What the colour is like, in a few words. */
  note: Record<Lang, string>
  soldOut?: boolean
}

const familyOf: Record<string, keyof typeof families> = { lipstick: 'velvet', lipliner: 'liner', gloss: 'gloss', foundation: 'skin', concealer: 'skin', blush: 'cheek', liquidblush: 'cheek' }

/** The shades a product comes in, or none for what has no shade to choose, such as a primer or a palette. */
export const shadesOf = (p: Product): Shade[] => (familyOf[p.kind] ? families[familyOf[p.kind]] : [])
/** The shade the catalogue shows. */
export const ownShade = (p: Product) => shadesOf(p).find((x) => x.name === p.shade.name)

/** A product in one shade, as the bag keeps it: lip-velvet-007:012. The catalogue's own shade needs no suffix. */
export const inShade = (p: Product, shade?: Shade) => (shade && shade.id !== ownShade(p)?.id ? `${p.id}:${shade.id}` : p.id)
export function fromBag(key: string): { p: Product; shade?: Shade; name: string } {
  const [id, shadeId] = key.split(':')
  const p = productById.get(id)!
  const shade = shadesOf(p).find((x) => x.id === shadeId) ?? ownShade(p)
  return { p, shade, name: shade?.name ?? p.shade.name }
}

/** The packshot in a shade. scripts/shade-images.py draws them. */
export const shadeImage = (p: Product, shade?: Shade) => (shade && shade.id !== ownShade(p)?.id ? productImage(p.id).replace(/\.png$/, `--${shade.id}.webp`) : productImage(p.id))

const textures = { cream: [cream, creamShape, creamClose], liquid: [liquid, liquidShape, liquidClose], powder: [powder, powderShape, powderClose] }
const textureOf: Record<string, keyof typeof textures> = { lipstick: 'cream', lipliner: 'cream', blush: 'powder' }
/** How the make-up looks spread out: light and shadow, and the shape they fall on. Any shade can lie behind them. */
export const textureFor = (p: Product) => {
  const [light, shape, close] = textures[textureOf[p.kind] ?? 'liquid']
  return { light, shape, close }
}
