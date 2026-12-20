import type { Asin } from './asin.js'
import type { DeliveryEstimate } from './delivery-estimate.js'
import type { Price } from './money.js'

export interface SearchResult {
  readonly asin: Asin
  readonly title: string
  readonly price: Price | null
  readonly isSponsored: boolean
  readonly link: string
  readonly rating: number | null
  readonly reviewCount: number | null
  readonly brand: string | null
  readonly delivery: DeliveryEstimate | null
}

export function productLink(origin: string, asin: Asin): string {
  return `${origin}/dp/${asin}`
}
