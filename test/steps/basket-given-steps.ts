import assert from 'node:assert/strict'
import { Given, type DataTable } from '@cucumber/cucumber'
import { KINDS_WITH_COVER, line, UNREADABLE_PRICE, type BasketLine, type ProductKind, type Shop } from '../support/fake/shop.js'
import type { AmazonWorld } from '../support/world.js'

type Row = Record<'asin' | 'title' | 'price' | 'quantity', string>

function fromRow({ asin, title, price, quantity }: Row): BasketLine {
  return { asin, title, price, quantity: Number(quantity), isSubscription: false }
}

function arrangeOrCheck(world: AmazonWorld, arrange: (shop: Shop) => void, check: (shop: Shop) => void): void {
  const { shop } = world.fakeAmazon
  if (world.outcome === undefined) arrange(shop)
  else check(shop)
}

function stocked(kind: ProductKind): (this: AmazonWorld, asin: string) => void {
  return function (asin) {
    this.fakeAmazon.shop.stock(asin, { kind })
  }
}

function asins(shop: Shop): string[] {
  return shop.basket.map(held => held.asin)
}

Given('the basket is empty', function (this: AmazonWorld) {
  this.fakeAmazon.shop.basket = []
})

Given('the basket holds:', function (this: AmazonWorld, table: DataTable) {
  this.fakeAmazon.shop.basket = (table.hashes() as Row[]).map(fromRow)
})

Given('the basket holds an item {string} whose price cannot be read', function (this: AmazonWorld, asin: string) {
  this.fakeAmazon.shop.basket = [{ ...line(asin), price: UNREADABLE_PRICE }]
})

Given('the basket holds {int} of {string}', function (this: AmazonWorld, quantity: number, asin: string) {
  arrangeOrCheck(
    this,
    shop => (shop.basket = quantity === 0 ? [] : [line(asin, quantity)]),
    shop => {
      assert.equal(shop.quantityOf(asin), quantity)
    },
  )
})

Given('the basket holds {string} and {string}', function (this: AmazonWorld, first: string, second: string) {
  this.fakeAmazon.shop.basket = [line(first), line(second)]
})

Given('the basket holds only {string}', function (this: AmazonWorld, asin: string) {
  arrangeOrCheck(
    this,
    shop => (shop.basket = [line(asin)]),
    shop => {
      assert.deepEqual(asins(shop), [asin])
      assert.equal(shop.coverDeclines, KINDS_WITH_COVER.includes(shop.productFor(asin).kind) ? 1 : 0)
    },
  )
})

Given('{string} is saved for later', function (this: AmazonWorld, asin: string) {
  this.fakeAmazon.shop.saved = [line(asin)]
})

Given('Amazon shows {string} for {string} without adding it', function (this: AmazonWorld, _: string, asin: string) {
  this.fakeAmazon.shop.addOutcomes.set(asin, 'confirms-without-adding')
})

Given('Amazon allows at most {int} of {string} per order', function (this: AmazonWorld, most: number, asin: string) {
  this.fakeAmazon.shop.limits.set(asin, most)
})

Given('product {string} offers subscribe and save', stocked('subscribe-and-save'))
Given('product {string} offers a protection plan after adding', stocked('protection-plan'))
Given(
  'product {string} keeps several hidden protection plan panels and opens one after adding',
  stocked('hidden-protection-plans'),
)
Given('product {string} is currently unavailable', stocked('unavailable'))
