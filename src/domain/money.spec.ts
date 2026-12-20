import { describe, expect, it } from 'vitest'
import { currencyForDomain, isKnownPrice, parseMoney, UNKNOWN_PRICE } from './money.js'

describe('parseMoney', () => {
  it.each([
    ['£24.99', 24.99, 'GBP'],
    ['£1,234.50', 1234.5, 'GBP'],
    ['24,99 €', 24.99, 'EUR'],
    ['24,99\u00A0€', 24.99, 'EUR'],
    ['1.234,50 €', 1234.5, 'EUR'],
    ['1\u202F234,50 €', 1234.5, 'EUR'],
    ['€19.99', 19.99, 'EUR'],
    ['$5', 5, 'USD'],
    ['$1,000', 1000, 'USD'],
    ['£0.99', 0.99, 'GBP'],
    ['  £6.50\n', 6.5, 'GBP'],
    ['GBP 24.99', 24.99, 'GBP'],
    ['24.99 EUR', 24.99, 'EUR'],
    ['₹1,499', 1499, 'INR'],
  ] as const)('reads %j as %d %s', (text, amount, currency) => {
    expect(parseMoney(text)).toEqual({ amount, currency })
  })

  it.each(['', 'Currently unavailable', '£', '£abc', '£24.99 £29.99', '£24.99£24.99', '-£5.00', '£1.2.3', '£24.999.1'])(
    'reports %j as unknown',
    text => {
      expect(parseMoney(text)).toBe(UNKNOWN_PRICE)
    },
  )

  it('uses the marketplace currency when the text has a number and no symbol', () => {
    expect(parseMoney('19.99', 'GBP')).toEqual({ amount: 19.99, currency: 'GBP' })
  })

  it('reports a number with no symbol and no marketplace currency as unknown', () => {
    expect(parseMoney('19.99')).toBe(UNKNOWN_PRICE)
  })

  it('reads a dollar sign as the marketplace currency when one is given', () => {
    expect(parseMoney('$5', 'CAD')).toEqual({ amount: 5, currency: 'CAD' })
  })

  it('keeps an unambiguous symbol over the marketplace currency', () => {
    expect(parseMoney('€19.99', 'GBP')).toEqual({ amount: 19.99, currency: 'EUR' })
  })
})

describe('isKnownPrice', () => {
  it('tells an amount from an unknown price', () => {
    expect(isKnownPrice({ amount: 1, currency: 'GBP' })).toBe(true)
    expect(isKnownPrice(UNKNOWN_PRICE)).toBe(false)
  })
})

describe('currencyForDomain', () => {
  it.each([
    ['amazon.co.uk', 'GBP'],
    ['amazon.com', 'USD'],
    ['amazon.de', 'EUR'],
    ['amazon.fr', 'EUR'],
    ['amazon.ca', 'CAD'],
    ['amazon.co.jp', 'JPY'],
  ] as const)('is %s for %s', (domain, currency) => {
    expect(currencyForDomain(domain)).toBe(currency)
  })

  it('is undefined for a marketplace it does not know', () => {
    expect(currencyForDomain('amazon.xx')).toBeUndefined()
  })
})
