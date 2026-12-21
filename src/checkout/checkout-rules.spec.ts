import { describe, expect, it } from 'vitest'
import { deliveryAddressesUrl, isDeliveryAddressesPage, isSavingADeliveryAddress } from './checkout-rules.js'
import { isSavingGiftOptions, isStillWith } from './checkout-rules.js'
import { checkoutEntryUrl, giftOptionsUrl, isGiftOptionsPage, mayPass, purchaseIn, whereItStopped } from './checkout-rules.js'

const SITE = 'https://www.amazon.co.uk'
const PURCHASE = 'p-000-0000000-0000001'

const GIFT_OPTIONS = [
  `${SITE}/checkout/entry/cart?proceedToCheckout=1`,
  `${SITE}/checkout/p/${PURCHASE}/gift?pipelineType=Chewbacca&referrer=gift`,
  `${SITE}/checkout/p/${PURCHASE}/gift-options?pipelineType=Chewbacca`,
]

const EVERYTHING_ELSE_IN_CHECKOUT = [
  `${SITE}/checkout/p/${PURCHASE}/spc`,
  `${SITE}/checkout/p/${PURCHASE}/pay`,
  `${SITE}/checkout/p/${PURCHASE}/address`,
  `${SITE}/checkout/p/${PURCHASE}/spc/place-order`,
  `${SITE}/checkout/p/${PURCHASE}/gift/../spc`,
  `${SITE}/checkout/p/${PURCHASE}/gifted`,
  `${SITE}/checkout/entry/buynow?asin=B0TESTAAA1`,
  `${SITE}/checkout/turbo-initiate`,
  `${SITE}/gp/buy/spc/handlers/static-submit-decoupled.html`,
  `${SITE}/gp/buy/payselect/handlers/display.html`,
  `${SITE}/gp/buy/gift/handlers/display.html`,
  'not a url',
]

describe('mayPass', () => {
  it.each([...GIFT_OPTIONS, ...EVERYTHING_ELSE_IN_CHECKOUT])('with no checkout access, refuses %s', url => {
    expect(mayPass(url, 'none')).toBe(false)
  })

  it.each(GIFT_OPTIONS)('with gift options access, lets %s through', url => {
    expect(mayPass(url, 'gift-options')).toBe(true)
  })

  it.each(EVERYTHING_ELSE_IN_CHECKOUT)('with gift options access, still refuses %s', url => {
    expect(mayPass(url, 'gift-options')).toBe(false)
  })
})

describe('isGiftOptionsPage', () => {
  it('is true only for the page the gift options are shown on', () => {
    expect(isGiftOptionsPage(`${SITE}/checkout/p/${PURCHASE}/gift?referrer=gift`)).toBe(true)
    expect(isGiftOptionsPage(`${SITE}/checkout/p/${PURCHASE}/spc`)).toBe(false)
    expect(isGiftOptionsPage(`${SITE}/gp/cart/view.html`)).toBe(false)
  })
})

describe('purchaseIn', () => {
  it('finds the purchase in a checkout address', () => {
    expect(purchaseIn(`${SITE}/checkout/p/${PURCHASE}/spc?x=1`)).toBe(PURCHASE)
  })

  it('finds none anywhere else', () => {
    expect(purchaseIn(`${SITE}/gp/cart/view.html`)).toBeUndefined()
  })
})

describe('giftOptionsUrl', () => {
  it('is the gift options page of that purchase', () => {
    expect(isGiftOptionsPage(giftOptionsUrl(SITE, PURCHASE))).toBe(true)
  })
})

describe('checkoutEntryUrl', () => {
  it('is the way in that the gift tools are allowed to use', () => {
    expect(mayPass(checkoutEntryUrl(SITE), 'gift-options')).toBe(true)
  })
})

describe('the upsell page the basket button leads to', () => {
  it('is refused, so the server never presses that button', () => {
    expect(mayPass(`${SITE}/checkout/byg/ref=ox_sc_byg_proceed?experienceType=ssdCarousel`, 'gift-options')).toBe(false)
  })
})

describe('whereItStopped', () => {
  it('names the refused addresses by path, with the purchase left out', () => {
    const refused = [`${SITE}/checkout/byg/ref=x?token=secret`, `${SITE}/checkout/p/${PURCHASE}/pay?x=1`]
    expect(whereItStopped(refused)).toBe('/checkout/byg/ref=x, /checkout/p/…/pay')
  })

  it('says so when nothing was refused', () => {
    expect(whereItStopped([])).toBe('nowhere it recognised')
  })
})

describe('isSavingGiftOptions', () => {
  it('is true for the address the gift options page saves to', () => {
    expect(isSavingGiftOptions(`${SITE}/checkout/p/${PURCHASE}/gift-options?pipelineType=Chewbacca`)).toBe(true)
  })

  it.each([`${SITE}/checkout/p/${PURCHASE}/gift`, 'https://unagi.amazon.co.uk/1/events/com.amazon.csm', `${SITE}/gp/cart/view.html`])(
    'is false for %s',
    url => {
      expect(isSavingGiftOptions(url)).toBe(false)
    },
  )
})

describe('isStillWith', () => {
  it('is true on a page of that checkout', () => {
    expect(isStillWith(`${SITE}/checkout/p/${PURCHASE}/gift?pipelineType=Chewbacca`, PURCHASE)).toBe(true)
  })

  it('is true on the sign-in page, where the account holder types the password to get back in', () => {
    expect(isStillWith(`${SITE}/ap/signin?openid.pape.max_auth_age=900`, PURCHASE)).toBe(true)
  })

  it.each([`${SITE}/gp/cart/view.html`, `${SITE}/checkout/p/p-000-0000000-0000002/gift`])('is false for %s', url => {
    expect(isStillWith(url, PURCHASE)).toBe(false)
  })
})

describe('the delivery addresses step', () => {
  const page = deliveryAddressesUrl(SITE, PURCHASE)
  const save = `${SITE}/checkout/p/${PURCHASE}/set/ship-to-multi?pipelineType=Chewbacca`

  it('is opened by its own address in the purchase', () => {
    expect(page).toBe(`${SITE}/checkout/p/${PURCHASE}/itemselect?pipelineType=Chewbacca&useCase=multiAddress`)
    expect(isDeliveryAddressesPage(page)).toBe(true)
    expect(isSavingADeliveryAddress(save)).toBe(true)
  })

  it('lets its page and its save through only for the delivery address tools', () => {
    expect([page, save].map(url => mayPass(url, 'delivery-addresses'))).toEqual([true, true])
    expect([page, save].map(url => mayPass(url, 'gift-options'))).toEqual([false, false])
    expect([page, save].map(url => mayPass(url, 'none'))).toEqual([false, false])
  })

  it.each(['spc', 'pay', 'address/shiptodestination', 'gift-options', 'set/split-line-item'])('still refuses %s', step => {
    expect(mayPass(`${SITE}/checkout/p/${PURCHASE}/${step}`, 'delivery-addresses')).toBe(false)
  })
})
