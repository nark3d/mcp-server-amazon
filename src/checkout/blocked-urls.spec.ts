import { describe, expect, it } from 'vitest'
import { isBlocked } from './blocked-urls.js'

const SITE = 'https://www.amazon.co.uk'

const PAYMENT_AND_ORDER = [
  `${SITE}/gp/buy/payselect/handlers/display.html`,
  `${SITE}/gp/buy/spc/handlers/display.html`,
  `${SITE}/gp/buy/spc/handlers/static-submit-decoupled.html`,
  `${SITE}/gp/buy/thankyou/handlers/display.html`,
  `${SITE}/checkout/p/p-123-4567890-1234567/pay`,
  `${SITE}/checkout/p/p-123-4567890-1234567/spc`,
  `${SITE}/checkout/p/p-123-4567890-1234567/spc/place-order`,
  `${SITE}/checkout/entry/buynow?asin=B0TESTAAA1`,
  `${SITE}/checkout/turbo-initiate`,
]

const GIFT_OPTIONS = [
  `${SITE}/gp/buy/gift/handlers/display.html`,
  `${SITE}/checkout/p/p-123-4567890-1234567/gift`,
  `${SITE}/checkout/entry/cart`,
]

const ORDINARY = [`${SITE}/gp/cart/view.html`, `${SITE}/dp/B0TESTAAA1`, `${SITE}/s?k=kettle`, `${SITE}/gp/css/order-history`]

describe('isBlocked', () => {
  it.each([...PAYMENT_AND_ORDER, ...GIFT_OPTIONS])('with no checkout access, blocks %s', url => {
    expect(isBlocked(url, 'none')).toBe(true)
  })

  it.each(PAYMENT_AND_ORDER)('with gift options access, still blocks %s', url => {
    expect(isBlocked(url, 'gift-options')).toBe(true)
  })

  it.each(GIFT_OPTIONS)('with gift options access, lets %s through', url => {
    expect(isBlocked(url, 'gift-options')).toBe(false)
  })

  it.each(ORDINARY)('never blocks %s', url => {
    expect(isBlocked(url, 'none')).toBe(false)
    expect(isBlocked(url, 'gift-options')).toBe(false)
  })
})
