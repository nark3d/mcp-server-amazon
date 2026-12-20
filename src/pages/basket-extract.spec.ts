import { describe, expect, it } from 'vitest'
import { readFixture } from '../../test/fixtures/read-fixture.js'
import { DomainError } from '../domain/domain-error.js'
import { extractBasket } from './basket-extract.js'

const GBP = 'GBP'
const emptyBasket = { isEmpty: true, items: [], subtotal: null }

describe('extractBasket', () => {
  it('reads each item with its ASIN, title, price and quantity, and the subtotal', () => {
    const { value, fallbacks } = extractBasket(readFixture('basket-two-items.html'), GBP)
    expect(value).toEqual({
      isEmpty: false,
      items: [
        { asin: 'B0TESTAAA1', title: 'Test Kettle', price: { amount: 24.99, currency: 'GBP' }, quantity: 1 },
        { asin: 'B0TESTAAA3', title: 'Test Mug', price: { amount: 6.5, currency: 'GBP' }, quantity: 2 },
      ],
      subtotal: { amount: 37.99, currency: 'GBP' },
    })
    expect(fallbacks).toEqual([])
  })

  it('does not count saved-for-later items', () => {
    const { value } = extractBasket(readFixture('basket-two-items.html'), GBP)
    expect(value.items.map(item => item.asin)).not.toContain('B0TESTAAA7')
  })

  it('keeps a row whose price cannot be read and marks the price unknown', () => {
    const { value } = extractBasket(readFixture('basket-unreadable-price.html'), GBP)
    expect(value.items[0]).toEqual({ asin: 'B0TESTAAA4', title: 'Test Toaster', price: 'unknown', quantity: 1 })
  })

  it('keeps a row with nothing readable but its ASIN', () => {
    const { value } = extractBasket(readFixture('basket-unreadable-price.html'), GBP)
    expect(value.items[1]).toEqual({ asin: 'B0TESTAAA8', title: null, price: 'unknown', quantity: null })
    expect(value.subtotal).toBe('unknown')
  })

  it.each(['basket-empty-uk.html', 'basket-empty-us.html', 'basket-empty-marker.html'])(
    'reports %s as empty',
    fixture => {
      expect(extractBasket(readFixture(fixture), GBP).value).toEqual(emptyBasket)
    },
  )

  it('reports an empty basket as empty when items are saved for later', () => {
    expect(extractBasket(readFixture('basket-empty-with-saved.html'), GBP).value).toEqual(emptyBasket)
  })

  it('reads a changed layout through the fallback selectors and names them', () => {
    const { value, fallbacks } = extractBasket(readFixture('basket-fallback.html'), GBP)
    expect(value).toEqual({
      isEmpty: false,
      items: [
        { asin: 'B0TESTAAA1', title: 'Test Kettle', price: { amount: 24.99, currency: 'GBP' }, quantity: 3 },
        { asin: 'B0TESTAAA3', title: 'Test Mug', price: { amount: 6.5, currency: 'GBP' }, quantity: 2 },
      ],
      subtotal: { amount: 87.97, currency: 'GBP' },
    })
    expect(fallbacks).toEqual(
      expect.arrayContaining([
        { field: 'items', selector: '[data-name="Active Items"] [data-asin]' },
        { field: 'item title', selector: '.sc-product-title .a-truncate-cut' },
        { field: 'item price', selector: '@data-price' },
        { field: 'item quantity', selector: 'input[name="quantityBox"]@value' },
        { field: 'item quantity', selector: '@data-quantity' },
        { field: 'subtotal', selector: '[data-name="Subtotals"] .sc-price' },
      ]),
    )
  })

  it('marks a bare number as unknown when the marketplace currency is not known', () => {
    const { value } = extractBasket(readFixture('basket-fallback.html'))
    expect(value.items[0]?.price).toBe('unknown')
  })

  it('fails with page-changed when there are no rows and nothing says the basket is empty', () => {
    const read = (): unknown => extractBasket(readFixture('basket-unrecognised.html'), GBP)
    expect(read).toThrow(DomainError)
    expect(read).toThrow(expect.objectContaining({ code: 'page-changed' }))
    expect(read).toThrow(/basket page.*items/)
  })
})
