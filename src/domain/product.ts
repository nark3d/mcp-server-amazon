import type { Asin } from './asin.js'
import type { DeliveryEstimate } from './delivery-estimate.js'
import type { Price } from './money.js'
import type { Variant } from './variant.js'

export type Availability = 'available' | 'unavailable'

export interface Product {
  readonly asin: Asin
  readonly title: string
  readonly price: Price | null
  readonly availability: Availability
  readonly rating: number | null
  readonly reviewCount: number | null
  readonly delivery: DeliveryEstimate | null
  readonly fastestDelivery: DeliveryEstimate | null
  readonly deliveryNote: string | null
  readonly brand: string | null
  readonly variants: readonly Variant[]
}
