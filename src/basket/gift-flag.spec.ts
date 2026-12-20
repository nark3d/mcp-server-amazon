import { describe, expect, it } from 'vitest'
import { parseAsin } from '../domain/asin.js'
import type { Basket, BasketItem } from '../domain/basket.js'
import { giftFlagOf } from './gift-flag.js'

const kettle = parseAsin('B0TESTAAA1')

function basketWith(isGift: boolean | null): Basket {
  const item: BasketItem = { asin: kettle, title: 'Test Kettle', price: 'unknown', quantity: 1, delivery: null, variants: [], isGift }
  return { isEmpty: false, items: [item], subtotal: null }
}

describe('giftFlagOf', () => {
  it.each([true, false])('gives %s when the box says so', isGift => {
    expect(giftFlagOf(basketWith(isGift), kettle)).toBe(isGift)
  })

  it('refuses with not-in-basket when the item is not there', () => {
    const read = (): unknown => giftFlagOf(basketWith(true), parseAsin('B0TESTAAA3'))
    expect(read).toThrow(expect.objectContaining({ code: 'not-in-basket' }))
  })

  it('refuses with no-gift-option when the item has no gift box', () => {
    const read = (): unknown => giftFlagOf(basketWith(null), kettle)
    expect(read).toThrow(expect.objectContaining({ code: 'no-gift-option' }))
  })
})
