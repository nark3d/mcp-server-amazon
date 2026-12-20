import type { Asin } from '../domain/asin.js'
import type { Basket } from '../domain/basket.js'
import { ToolError } from '../tools/tool-error.js'

export function giftFlagOf(basket: Basket, asin: Asin): boolean {
  const item = basket.items.find(held => held.asin === asin)
  if (item === undefined) throw new ToolError('not-in-basket', `${asin} is not in the basket.`)
  if (item.isGift === null) throw new ToolError('no-gift-option', `Amazon offers no gift box for ${asin}.`)
  return item.isGift
}
