import assert from 'node:assert/strict'
import { Given, Then } from '@cucumber/cucumber'
import type { ReplyPrice } from '../support/basket-reply.js'
import { cables, type FakeResult } from '../support/fake/search-page.js'
import type { ProductKind } from '../support/fake/shop.js'
import { errorText, replyOf, textOf } from '../support/reply.js'
import { eventually } from '../support/eventually.js'
import type { AmazonWorld } from '../support/world.js'

interface FoundProduct {
  readonly asin: string
  readonly title: string
  readonly link: string
  readonly price: ReplyPrice
  readonly isSponsored: boolean
}

interface ProductReply {
  readonly title: string
  readonly price: ReplyPrice
  readonly availability: string
}

const ASIN = /^[A-Z0-9]{10}$/
const SPONSORED: FakeResult = { asin: 'B0SPONSOR1', title: 'Test Cable Sponsored', price: '£4.99', isSponsored: true }
const MORE_THAN_THE_TOOL_RETURNS = 25

function found(world: AmazonWorld): FoundProduct[] {
  return replyOf(world) as FoundProduct[]
}

function product(world: AmazonWorld): ProductReply {
  return replyOf(world) as ProductReply
}

function stocked(kind: ProductKind): (this: AmazonWorld, asin: string) => void {
  return function (asin) {
    this.fakeAmazon.shop.stock(asin, { kind })
  }
}

Given('Amazon has search results for {string}', function (this: AmazonWorld, term: string) {
  this.fakeAmazon.catalogue.searches.set(term, cables(MORE_THAN_THE_TOOL_RETURNS))
})

Given("Amazon's results for {string} include a sponsored product", function (this: AmazonWorld, term: string) {
  this.fakeAmazon.catalogue.searches.set(term, [cables(1)[0], SPONSORED, ...cables(3).slice(1)])
})

Given('Amazon has no results for {string}', function (this: AmazonWorld, term: string) {
  this.fakeAmazon.catalogue.searches.set(term, [])
})

Given(/^Amazon sells product "([^"]+)" titled "(.+)"$/, function (this: AmazonWorld, asin: string, titleAndPrice: string) {
  const [title, price] = titleAndPrice.split('" at "')
  this.fakeAmazon.shop.stock(asin, { title, price })
})

Given('Amazon has no product {string}', stocked('missing'))
Given("Amazon's product page for {string} has no recognisable title", stocked('no-title'))

Then('at most {int} products are returned', function (this: AmazonWorld, most: number) {
  assert.equal(found(this).length, Math.min(most, MORE_THAN_THE_TOOL_RETURNS))
})

Then('every product has an ASIN, a title and a link', function (this: AmazonWorld) {
  for (const { asin, title, link } of found(this)) {
    assert.match(asin, ASIN)
    assert.match(title, /^Test Cable \d+m$/)
    assert.ok(link.endsWith(`/dp/${asin}`), link)
  }
})

Then('prices are given as an amount and the currency {string}', function (this: AmazonWorld, currency: string) {
  const prices = found(this).map(result => result.price)
  assert.deepEqual(prices.slice(0, 3), [{ amount: 5.49, currency }, { amount: 6.49, currency }, null])
  assert.ok(prices.every(price => price === null || (price !== 'unknown' && price.currency === currency)))
})

Then('every product link in the result starts with {string}', function (this: AmazonWorld, start: string) {
  assert.ok(found(this).every(result => result.link.startsWith(start)), JSON.stringify(found(this)))
})

Then('that product is marked as sponsored', function (this: AmazonWorld) {
  const sponsored = found(this).filter(result => result.isSponsored)
  assert.deepEqual(sponsored.map(result => [result.asin, result.title]), [[SPONSORED.asin, SPONSORED.title]])
})

Then('the result says no products were found', function (this: AmazonWorld) {
  assert.match(textOf(this.outcome), /No products were found/)
})

Then('the title is {string}', function (this: AmazonWorld, title: string) {
  assert.equal(product(this).title, title)
})

Then('the price is {float} GBP', function (this: AmazonWorld, amount: number) {
  assert.deepEqual(product(this).price, { amount, currency: 'GBP' })
})

Then('the product is reported as unavailable', function (this: AmazonWorld) {
  assert.equal(product(this).availability, 'unavailable')
})

Then('no price is given', function (this: AmazonWorld) {
  assert.equal(product(this).price, null)
})

Then('the message names the page and the missing field', function (this: AmazonWorld) {
  assert.match(errorText(this), /The product page has changed: no known selector matched the title\./)
})

Given('the server is not pointed at the stand-in', function (this: AmazonWorld) {
  this.pointsAtStandIn = false
})

Then('the server log says pages are opened on {string}', async function (this: AmazonWorld, origin: string) {
  const wanted = `Pages are opened on ${origin}`
  assert.ok(await eventually(() => this.serverLog.includes(wanted)), `the server log was: ${this.serverLog}`)
})
