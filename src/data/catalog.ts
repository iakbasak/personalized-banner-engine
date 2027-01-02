import feed from './catalog.json'
import type { Product } from '../engine/types'

export const products = feed.products as Product[]
export const productById = new Map(products.map((p) => [p.id, p]))

/** In production this is the transparent PNG from Shopify's CDN; here, PNGs in public/products. */
export const productImage = (id: string) => `${import.meta.env.BASE_URL}products/${id}.png`

/** What sells most, in order. Fills the home tabs and the Shop menu. */
export const BEST_SELLERS = ['lip-velvet-007', 'face-found-n120', 'eye-mascara-vol', 'face-blush-petal', 'eye-palette-dusk', 'lip-gloss-03', 'prep-spray', 'face-blush-dewy', 'lip-velvet-012']
