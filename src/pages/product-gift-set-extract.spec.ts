import { describe, expect, it } from 'vitest'
import { readFixture } from '../../test/fixtures/read-fixture.js'
import { parseAsin } from '../domain/asin.js'
import { extractProduct } from './product-extract.js'

const today = new Date('2026-12-20T12:00:00Z')
const options = { currency: 'GBP', today } as const
const product = extractProduct(readFixture('product-gift-set.html'), parseAsin('B0TESTAAA1'), options).value

describe('extractProduct, what a gift buyer needs', () => {
  it('reads the brand out of the store link', () => {
    expect(product.brand).toBe('Test & Sons')
  })

  it('reads the selected variants, naming one from its id when it has no label', () => {
    expect(product.variants).toEqual([
      { name: 'Colour Name', value: 'Cosy Collection' },
      { name: 'size name', value: 'Large' },
    ])
  })

  it('reads the delivery estimate from the medium-sized delivery block', () => {
    expect(product.delivery).toEqual({ text: 'Tuesday, 12 January', latestArrival: '2027-01-12' })
  })

  it('reads what Amazon says about arriving before Christmas', () => {
    expect(product.deliveryNote).toBe('Arrives after Christmas. Need a gift sooner?')
  })
})
