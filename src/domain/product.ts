import type { Asin } from './asin.js'
import type { Price } from './money.js'

export type Availability = 'available' | 'unavailable'

export interface DeliveryEstimate {
  readonly text: string
  readonly latestArrival: string
}

export interface Product {
  readonly asin: Asin
  readonly title: string
  readonly price: Price | null
  readonly availability: Availability
  readonly rating: number | null
  readonly reviewCount: number | null
  readonly delivery: DeliveryEstimate | null
  readonly fastestDelivery: DeliveryEstimate | null
}
