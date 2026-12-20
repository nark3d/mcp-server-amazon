import { describe, expect, it } from 'vitest'
import { readFixture } from '../../test/fixtures/read-fixture.js'
import { DomainError } from '../domain/domain-error.js'
import { extractOrders } from './orders-extract.js'

const order = {
  number: '000-0000000-0000001',
  date: '20 December 2026',
  total: { amount: 31.49, currency: 'GBP' },
  status: 'Delivered 22 December',
  items: [
    { title: 'Test Kettle', asin: 'B0TESTAAA1' },
    { title: 'Test Mug', asin: 'B0TESTAAA3' },
  ],
}

describe('extractOrders', () => {
  it('reads each order with its number, date, total, status and items', () => {
    const { value, fallbacks } = extractOrders(readFixture('orders.html'), { currency: 'GBP' })
    expect(value).toEqual([order])
    expect(fallbacks).toEqual([])
  })

  it('leaves the delivery name and address out of the result altogether by default', () => {
    const { value } = extractOrders(readFixture('orders.html'), { currency: 'GBP' })
    expect(value[0]).not.toHaveProperty('delivery')
    expect(JSON.stringify(value)).not.toMatch(/Test Person|1 Test Street|Testtown|TE5 7ST/)
  })

  it('leaves them out when the switch is explicitly off', () => {
    const { value } = extractOrders(readFixture('orders.html'), { includeDeliveryAddress: false })
    expect(JSON.stringify(value)).not.toMatch(/Test Person|1 Test Street/)
  })

  it('gives the delivery name and address when asked', () => {
    const { value } = extractOrders(readFixture('orders.html'), { includeDeliveryAddress: true, currency: 'GBP' })
    expect(value).toEqual([
      { ...order, delivery: { name: 'Test Person', address: '1 Test Street, Testtown, TE5 7ST, United Kingdom' } },
    ])
  })

  it('returns an empty list, not an error, when there are no orders', () => {
    expect(extractOrders(readFixture('orders-none.html'), {}).value).toEqual([])
  })

  it('reads a changed layout through the fallback selectors and names them', () => {
    const options = { includeDeliveryAddress: true, currency: 'GBP' } as const
    const { value, fallbacks } = extractOrders(readFixture('orders-fallback.html'), options)
    expect(value).toEqual([
      {
        number: '000-0000000-0000001',
        date: '20 December 2026',
        total: { amount: 31.49, currency: 'GBP' },
        status: 'Arriving tomorrow',
        items: [{ title: 'Test Kettle', asin: null }],
        delivery: { name: 'Test Person', address: '1 Test Street, Testtown' },
      },
    ])
    expect(new Set(fallbacks.map(use => use.field))).toEqual(
      new Set(['orders', 'order number', 'date', 'total', 'status', 'items', 'item title', 'delivery details', 'delivery name']),
    )
  })

  it('marks what it cannot read and keeps the order', () => {
    const { value } = extractOrders(readFixture('orders-bare.html'), { includeDeliveryAddress: true })
    expect(value).toEqual([
      {
        number: '000-0000000-0000001',
        date: null,
        total: 'unknown',
        status: null,
        items: [],
        delivery: { name: null, address: null },
      },
    ])
  })

  it('fails with page-changed when there is no order list the extractor knows', () => {
    const read = (): unknown => extractOrders(readFixture('orders-unrecognised.html'), {})
    expect(read).toThrow(DomainError)
    expect(read).toThrow(expect.objectContaining({ code: 'page-changed' }))
    expect(read).toThrow(/orders page.*orders/)
  })

  it('fails with page-changed when an order has no number', () => {
    const read = (): unknown => extractOrders(readFixture('orders-no-number.html'), {})
    expect(read).toThrow(expect.objectContaining({ code: 'page-changed' }))
    expect(read).toThrow(/orders page.*order number/)
  })
})
