import type { Asin } from './asin.js'
import type { Price } from './money.js'

export type Availability = 'available' | 'unavailable'

export interface Product {
  readonly asin: Asin
  readonly title: string
  /** Null when the page shows no price at all. */
  readonly price: Price | null
  readonly availability: Availability
  readonly rating: number | null
  readonly reviewCount: number | null
}
