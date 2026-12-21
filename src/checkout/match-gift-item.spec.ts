import { describe, expect, it } from 'vitest'
import { parseAsin } from '../domain/asin.js'
import type { BasketItem } from '../domain/basket.js'
import type { GiftOptions } from '../domain/gift-options.js'
import { giftOptionsFor, hasGiftOptionsFor } from './match-gift-item.js'

function onGiftPage(index: number, title: string, variant: string | null): GiftOptions {
  return { index, title, variant, isGift: true, message: null, wrap: { available: false } }
}

function inBasket(title: string | null, variants: BasketItem['variants'] = []): BasketItem {
  const asin = parseAsin('B0TESTAAA1')
  return { asin, title, price: 'unknown', quantity: 1, delivery: null, variants, isGift: true }
}

const page = [
  onGiftPage(0, 'Test Mug', null),
  onGiftPage(1, 'Test Candle Set', 'Colour Name: Cosy Collection'),
  onGiftPage(2, 'Test Candle Set', 'Colour Name: Midnight Collection'),
]

describe('giftOptionsFor', () => {
  it('finds the item with the same title', () => {
    expect(giftOptionsFor(page, inBasket('Test Mug')).index).toBe(0)
  })

  it('ignores spacing and letter case in the title', () => {
    expect(giftOptionsFor(page, inBasket('  test   MUG ')).index).toBe(0)
  })

  it('tells two items with one title apart by their variant', () => {
    const midnight = inBasket('Test Candle Set', [{ name: 'Colour Name', value: 'Midnight Collection' }])
    expect(giftOptionsFor(page, midnight).index).toBe(2)
  })

  it('refuses when nothing on the page has that title', () => {
    const find = (): unknown => giftOptionsFor(page, inBasket('Test Kettle'))
    expect(find).toThrow(expect.objectContaining({ code: 'gift-item-not-found' }))
  })

  it('refuses when it cannot tell which of two it is', () => {
    const find = (): unknown => giftOptionsFor(page, inBasket('Test Candle Set'))
    expect(find).toThrow(expect.objectContaining({ code: 'gift-item-not-found' }))
  })
})

describe('hasGiftOptionsFor', () => {
  it('says yes when exactly one item on the page matches', () => {
    expect(hasGiftOptionsFor(page, inBasket('Test Mug'))).toBe(true)
  })

  it('says no when the page does not have the item', () => {
    expect(hasGiftOptionsFor(page, inBasket('Test Kettle'))).toBe(false)
  })
})
