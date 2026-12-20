import { describe, expect, it } from 'vitest'
import { readFixture } from '../../test/fixtures/read-fixture.js'
import { parseAsin } from '../domain/asin.js'
import { DomainError } from '../domain/domain-error.js'
import { extractProduct } from './product-extract.js'

const kettle = parseAsin('B0TESTAAA1')
const lamp = parseAsin('B0TESTAAA2')
const price = { amount: 24.99, currency: 'GBP' }

const today = new Date('2026-12-20T12:00:00Z')
const plain = { deliveryNote: null, brand: null, variants: [] }

describe('extractProduct', () => {
  it('skips a delivery line that names no date', () => {
    const html = readFixture('product.html').replaceAll('Saturday, 27 December', 'for Prime members')
    const { value } = extractProduct(html, kettle, { currency: 'GBP', today })
    expect(value.delivery).toBeNull()
  })

  it('reads the title, price, availability, rating and review count', () => {
    const { value, fallbacks } = extractProduct(readFixture('product.html'), kettle, { currency: 'GBP', today })
    expect(value).toEqual({
      asin: 'B0TESTAAA1',
      title: 'Test Kettle',
      price,
      availability: 'available',
      rating: 4.5,
      reviewCount: 1234,
      delivery: { text: 'Saturday, 27 December', latestArrival: '2026-12-27' },
      fastestDelivery: { text: 'Tomorrow, 21 December', latestArrival: '2026-12-21' },
      ...plain,
    })
    expect(fallbacks).toEqual([])
  })

  it('reports a product with no price as unavailable with no price', () => {
    const { value } = extractProduct(readFixture('product-unavailable.html'), lamp, { currency: 'GBP', today })
    expect(value).toEqual({
      asin: 'B0TESTAAA2',
      title: 'Test Lamp',
      price: null,
      availability: 'unavailable',
      rating: null,
      reviewCount: null,
      delivery: null,
      fastestDelivery: null,
      ...plain,
    })
  })

  it('fails with page-changed, naming the page and the field, when no title is found', () => {
    const read = (): unknown => extractProduct(readFixture('product-no-title.html'), kettle, { currency: 'GBP', today })
    expect(read).toThrow(DomainError)
    expect(read).toThrow(expect.objectContaining({ code: 'page-changed' }))
    expect(read).toThrow(/product page.*title/)
  })

  it('reads a changed layout through the fallback selectors and names them', () => {
    const { value, fallbacks } = extractProduct(readFixture('product-fallback.html'), kettle, { currency: 'GBP', today })
    expect(value).toMatchObject({ title: 'Test Kettle', price, availability: 'available', rating: 4.5, reviewCount: 1234 })
    expect(fallbacks).toEqual([
      { field: 'title', selector: 'h1#title' },
      { field: 'price', selector: '#corePrice_feature_div .a-offscreen' },
      { field: 'rating', selector: '#acrPopover@title' },
      { field: 'review count', selector: '#acrCustomerReviewText' },
      { field: 'delivery', selector: '#deliveryBlockMessage' },
    ])
    const delivery = { text: 'FREE delivery Saturday, 27 December', latestArrival: '2026-12-27' }
    expect(value).toMatchObject({ delivery, fastestDelivery: null })
  })

  it('reads a price that the browser has left in parts', () => {
    const { value } = extractProduct(readFixture('product-rendered-price.html'), kettle, { currency: 'GBP', today })
    expect(value.price).toEqual(price)
  })

  it('reads a bare number in the marketplace currency', () => {
    const { value } = extractProduct(readFixture('product-hidden-price.html'), kettle, { currency: 'GBP', today })
    expect(value.price).toEqual(price)
  })

  it('marks a bare number unknown when the marketplace currency is not known', () => {
    const { value } = extractProduct(readFixture('product-hidden-price.html'), kettle, { today })
    expect(value).toMatchObject({ price: 'unknown', availability: 'available' })
  })
})
