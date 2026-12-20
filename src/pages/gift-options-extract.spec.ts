import { describe, expect, it } from 'vitest'
import { readFixture } from '../../test/fixtures/read-fixture.js'
import { extractGiftOptions } from './gift-options-extract.js'

const [mug, cosy, midnight] = extractGiftOptions(readFixture('gift-options.html'), 'GBP').value

describe('extractGiftOptions', () => {
  it('reads each item in page order with its title and variant line', () => {
    expect(mug).toMatchObject({ index: 0, title: 'Test Mug', variant: null })
    expect(cosy).toMatchObject({ index: 1, title: 'Test Candle Set', variant: 'Colour Name: Cosy Collection' })
    expect(midnight).toMatchObject({ index: 2, variant: 'Colour Name: Midnight Collection' })
  })

  it('reads the message and the chosen wrap of an item marked as a gift', () => {
    const wrap = { available: true, chosen: true, label: 'Wrap in a gift bag (100% recycled)', price: { amount: 2.99, currency: 'GBP' } }
    expect(cosy).toMatchObject({ isGift: true, message: 'Happy Christmas, with love', wrap })
  })

  it('reports no message for an item that is not a gift, whatever the box holds', () => {
    expect(mug).toMatchObject({ isGift: false, message: null })
    expect(mug.wrap).toMatchObject({ available: true, chosen: false })
  })

  it('reports an empty message as none and a missing wrap box as not available', () => {
    expect(midnight).toMatchObject({ isGift: true, message: null, wrap: { available: false } })
  })

  it('never returns the sender name', () => {
    expect(JSON.stringify([mug, cosy, midnight])).not.toContain('Test Person')
  })

  it('fails with page-changed when the page has no gift items it knows', () => {
    const read = (): unknown => extractGiftOptions('<html><body><h2>Something else</h2></body></html>', 'GBP')
    expect(read).toThrow(expect.objectContaining({ code: 'page-changed' }))
  })
})
