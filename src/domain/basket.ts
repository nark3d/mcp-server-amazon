import type { Asin } from './asin.js'
import type { Price } from './money.js'

/**
 * One row of the basket. A row is always returned, so a field that could not
 * be read is marked: the price as unknown, the title or quantity as null.
 */
export interface BasketItem {
  readonly asin: Asin
  readonly title: string | null
  readonly price: Price
  readonly quantity: number | null
}

/** The active basket. Saved-for-later items are not part of it. */
export interface Basket {
  readonly isEmpty: boolean
  readonly items: readonly BasketItem[]
  /** Null when the basket is empty. */
  readonly subtotal: Price | null
}
