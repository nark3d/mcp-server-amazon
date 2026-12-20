import type { Asin } from './asin.js'
import type { DeliveryEstimate } from './delivery-estimate.js'
import type { Price } from './money.js'
import type { Variant } from './variant.js'

export interface BasketItem {
  readonly asin: Asin
  readonly title: string | null
  readonly price: Price
  readonly quantity: number | null
  readonly delivery: DeliveryEstimate | null
  readonly variants: readonly Variant[]
  readonly isGift: boolean | null
}

export interface Basket {
  readonly isEmpty: boolean
  readonly items: readonly BasketItem[]
  readonly subtotal: Price | null
}
