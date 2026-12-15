import feed from './catalog.json'
import type { Product } from '../engine/types'

export const products = feed.products as Product[]
export const productById = new Map(products.map((p) => [p.id, p]))

/** In production this is the transparent PNG from Shopify's CDN; here, rendered PNGs (scripts/render-packshots.py). */
export const productImage = (id: string) => `${import.meta.env.BASE_URL}products/${id}.png`
