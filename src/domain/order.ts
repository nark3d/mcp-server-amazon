import type { Asin } from './asin.js'
import type { Price } from './money.js'

export interface OrderItem {
  readonly title: string
  readonly asin: Asin | null
}

/** Personal data. It is read from the page only when the account holder has asked for it. */
export interface DeliveryDetails {
  readonly name: string | null
  readonly address: string | null
}

export interface Order {
  readonly number: string
  /** The date as Amazon prints it, such as "20 December 2026". */
  readonly date: string | null
  readonly total: Price
  readonly status: string | null
  readonly items: readonly OrderItem[]
  /** Left out altogether unless delivery details were asked for. */
  readonly delivery?: DeliveryDetails
}
