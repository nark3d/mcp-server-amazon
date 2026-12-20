import type { Asin } from './asin.js'
import type { Price } from './money.js'

export interface BasketItem {
  readonly asin: Asin
  readonly title: string | null
  readonly price: Price
  readonly quantity: number | null
}

export interface Basket {
  readonly isEmpty: boolean
  readonly items: readonly BasketItem[]
  readonly subtotal: Price | null
}
