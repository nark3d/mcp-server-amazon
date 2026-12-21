import assert from 'node:assert/strict'
import { Given, Then, When } from '@cucumber/cucumber'
import { anyText, replyOf } from '../support/reply.js'
import type { AmazonWorld } from '../support/world.js'

const GIFT_OPTIONS_ADDRESSES = new Set(['/checkout/entry/cart', '/checkout/p/gift', '/checkout/p/gift-options'])
const CHECKOUT_ADDRESS = /^\/(gp\/buy|checkout)\//
const MESSAGES_BUILT_FOR_THE_TEST = new Map([['a message of 241 characters', 'a'.repeat(241)]])

interface GiftReply {
  readonly items: { asin: string; isGift: boolean; message: string | null; wrap: { available: boolean; chosen?: boolean } }[]
  readonly whereToSeeThem: string
}

function messageFor(written: string): string {
  return MESSAGES_BUILT_FOR_THE_TEST.get(written) ?? written
}

function replyItem(world: AmazonWorld, asin: string): GiftReply['items'][number] {
  const item = (replyOf(world) as GiftReply).items.find(candidate => candidate.asin === asin)
  assert.ok(item !== undefined, `${asin} is not in the reply`)
  return item
}

When('a client sets the gift message {string} with wrap for {string}', async function (this: AmazonWorld, message: string, asin: string) {
  await this.callTool('set-gift-options', { asin, message: messageFor(message), wrap: true })
})

When('a client sets the gift message {string} without wrap for {string}', async function (this: AmazonWorld, message: string, asin: string) {
  await this.callTool('set-gift-options', { asin, message: messageFor(message), wrap: false })
})

Given('Amazon offers no gift wrap for {string}', function (this: AmazonWorld, asin: string) {
  this.fakeAmazon.shop.withoutWrap.add(asin)
})

Given('checkout opens on the payment step', function (this: AmazonWorld) {
  this.fakeAmazon.shop.checkoutLanding = 'payment'
})

Given('checkout opens on a page the server does not know', function (this: AmazonWorld) {
  this.fakeAmazon.shop.checkoutLanding = 'unknown'
})

Given("Amazon's page objects to the gift message", function (this: AmazonWorld) {
  this.fakeAmazon.shop.objectsToGiftMessages = true
})

Given('Amazon does not keep gift options', function (this: AmazonWorld) {
  this.fakeAmazon.shop.keepsGiftOptions = false
})

Given('the checkout lapses', function (this: AmazonWorld) {
  for (const purchase of this.fakeAmazon.shop.purchases) purchase.hasLapsed = true
})

function checkoutLink(world: AmazonWorld): string {
  return `/checkout/p/${String(world.fakeAmazon.shop.purchases.at(-1)?.id)}/gift`
}

Then('checkout was entered {int} time(s)', function (this: AmazonWorld, times: number) {
  const entries = this.fakeAmazon.requests.filter(request => request.path === '/checkout/entry/cart')
  assert.equal(entries.length, times)
})

Then('the reply gives the checkout that holds the message, to pay from', function (this: AmazonWorld) {
  assert.ok(anyText(this).includes(checkoutLink(this)), anyText(this))
  assert.match(anyText(this), /pays? from/)
})

Then('the stand-in holds the gift message {string} for {string}', function (this: AmazonWorld, message: string, asin: string) {
  assert.equal(this.fakeAmazon.shop.giftMessages.get(asin), message, anyText(this))
})

Then('the stand-in holds no gift message for {string}', function (this: AmazonWorld, asin: string) {
  assert.equal(this.fakeAmazon.shop.giftMessages.get(asin), undefined)
})

Then('the stand-in holds gift wrap for {string}', function (this: AmazonWorld, asin: string) {
  assert.ok(this.fakeAmazon.shop.wraps.has(asin), anyText(this))
})

Then('the stand-in holds no gift wrap for {string}', function (this: AmazonWorld, asin: string) {
  assert.ok(!this.fakeAmazon.shop.wraps.has(asin), anyText(this))
})

Then('the reply says the message was saved and the wrap costs {string}', function (this: AmazonWorld, price: string) {
  assert.match(anyText(this), /Gift message saved/)
  assert.ok(anyText(this).includes(price.replace('£', '')), anyText(this))
})

Then('the reply says wrap is not available for this item', function (this: AmazonWorld) {
  assert.match(anyText(this), /Gift wrap is not available for this item/)
})

Then('only the gift options addresses of checkout were requested', function (this: AmazonWorld) {
  const asked = this.fakeAmazon.requests.map(request => request.path).filter(path => CHECKOUT_ADDRESS.test(path))
  assert.ok(asked.length > 0, 'checkout was never entered')
  assert.deepEqual(asked.filter(path => !GIFT_OPTIONS_ADDRESSES.has(path)), [])
})

Then('the reply gives {string} the gift message {string} with wrap chosen', function (this: AmazonWorld, asin: string, message: string) {
  const { isGift, message: held, wrap } = replyItem(this, asin)
  assert.deepEqual({ isGift, held, wrap: wrap.chosen }, { isGift: true, held: message, wrap: true })
})

Then('the reply says {string} is not a gift', function (this: AmazonWorld, asin: string) {
  assert.equal(replyItem(this, asin).isGift, false)
})
