import { describe, expect, it } from 'vitest'
import { readFixture } from '../../test/fixtures/read-fixture.js'
import { extractBasket } from './basket-extract.js'

const today = new Date('2026-12-20T12:00:00Z')
const items = extractBasket(readFixture('basket-gift-items.html'), { currency: 'GBP', today }).value.items

describe('extractBasket, what the basket page shows beside each item', () => {
  it('reads the delivery line and its latest arrival date', () => {
    expect(items[0]?.delivery).toEqual({ text: 'FREE delivery Tomorrow, 21 Dec', latestArrival: '2026-12-21' })
  })

  it('leaves out a delivery line that names no date', () => {
    expect(items[1]?.delivery).toBeNull()
  })

  it('reads every variant line as a name and a value', () => {
    expect(items[0]?.variants).toEqual([
      { name: 'Colour Name', value: 'Cosy Collection' },
      { name: 'Size', value: 'Pack of 4: Large' },
    ])
    expect(items[1]?.variants).toEqual([])
  })

  it.each([
    { index: 0, isGift: true, why: 'the box is ticked' },
    { index: 1, isGift: false, why: 'the box is not ticked' },
    { index: 2, isGift: null, why: 'the item has no gift box' },
  ])('says isGift is $isGift when $why', ({ index, isGift }) => {
    expect(items[index]?.isGift).toBe(isGift)
  })
})
