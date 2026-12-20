import assert from 'node:assert/strict'
import { Then, When } from '@cucumber/cucumber'
import { assertReplyIsTheBasket, assertReplySaysEmpty, basketReply, replyItem } from '../support/basket-reply.js'
import { anyText, errorText, replyOf, textOf } from '../support/reply.js'
import type { AmazonWorld } from '../support/world.js'

const ARGUMENTS: Readonly<Record<string, Record<string, unknown>>> = {
  'search-products': { searchTerm: 'kettle' },
  'get-product-details': { asin: 'B0TESTAAA1' },
  'add-to-cart': { asin: 'B0TESTAAA1' },
  'remove-from-cart': { asin: 'B0TESTAAA1' },
}

interface Held {
  readonly asin: string
}

const asinOf = (held: Held): string => held.asin

function heldBefore(world: AmazonWorld): Held[] {
  return (JSON.parse(world.basketBefore) as { basket: Held[] }).basket
}

const CHECKOUT = /checkout|\/buy\/|\/gp\/buy/i

When('a client has called every registered tool', async function (this: AmazonWorld) {
  await this.listTools()
  assert.ok(this.toolNames.length > 0, 'no tool is registered')
  for (const tool of this.toolNames) textOf(await this.call(tool, ARGUMENTS[tool] ?? {}))
})

Then('no checkout page was requested', function (this: AmazonWorld) {
  const urls = this.fakeAmazon.requests.map(request => request.url)
  assert.ok(urls.includes('/gp/cart/view.html'), 'the basket page, which links to the checkout, was never opened')
  assert.deepEqual(urls.filter(url => CHECKOUT.test(url)), [])
})

Then('the basket is reported as empty', function (this: AmazonWorld) {
  assertReplySaysEmpty(this)
  assert.deepEqual(this.fakeAmazon.shop.basket, [])
})

Then('both items are returned with their ASIN, title, price and quantity', function (this: AmazonWorld) {
  assert.equal(basketReply(this).items.length, 2)
  assertReplyIsTheBasket(this)
})

Then('the subtotal is {float} GBP', function (this: AmazonWorld, amount: number) {
  assert.deepEqual(basketReply(this).subtotal, { amount, currency: 'GBP' })
})

Then('the item {string} is returned with its price marked unknown', function (this: AmazonWorld, asin: string) {
  assert.equal(replyItem(this, asin).price, 'unknown')
})

Then('the reply states the basket quantity is {int}', function (this: AmazonWorld, quantity: number) {
  assert.ok(textOf(this.outcome).includes(`The basket quantity is ${String(quantity)}.`), textOf(this.outcome))
})

Then('the reply does not say the item was added', function (this: AmazonWorld) {
  assert.doesNotMatch(errorText(this), /\bAdded\b|was added|has been added/i)
})

Then('the reply says fewer were added than asked for', function (this: AmazonWorld) {
  assert.match(textOf(this.outcome), /Fewer were added than asked for: 5 asked, 2 added\./)
})

Then('the basket holds {int} of {string} as a one-time purchase', function (this: AmazonWorld, quantity: number, asin: string) {
  const expected = [{ ...this.fakeAmazon.shop.basket[0], asin, quantity, isSubscription: false }]
  assert.deepEqual(this.fakeAmazon.shop.basket, expected)
  textOf(this.outcome)
})

Then('the basket is unchanged', function (this: AmazonWorld) {
  assert.ok(anyText(this) !== '', 'the call returned nothing')
  assert.equal(this.fakeAmazon.shop.snapshot(), this.basketBefore)
})

Then('the reply lists the {int} items that were removed', function (this: AmazonWorld, count: number) {
  const { removed } = replyOf(this) as { removed: Held[] }
  assert.deepEqual(removed.map(asinOf), heldBefore(this).map(asinOf))
  assert.equal(removed.length, count)
})

Then('{string} is still saved for later', function (this: AmazonWorld, asin: string) {
  textOf(this.outcome)
  assert.deepEqual(this.fakeAmazon.shop.saved.map(held => held.asin), [asin])
})
