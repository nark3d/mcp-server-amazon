import type { Asin } from './asin.js'
import type { Price } from './money.js'

export interface OrderItem {
  readonly title: string
  readonly asin: Asin | null
}

export interface DeliveryDetails {
  readonly name: string | null
  readonly address: string | null
}

export interface Order {
  readonly number: string
  readonly date: string | null
  readonly total: Price
  readonly status: string | null
  readonly items: readonly OrderItem[]
  readonly delivery?: DeliveryDetails
}
