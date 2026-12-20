import assert from 'node:assert/strict'
import { Given, Then, When } from '@cucumber/cucumber'
import type { AmazonWorld } from '../support/world.js'
import { anyText } from '../support/reply.js'

When('a client calls "mark-as-gift" for {string} with gift {word}', async function (this: AmazonWorld, asin: string, gift: string) {
  await this.callTool('mark-as-gift', { asin, isGift: gift === 'true' })
})

Given('{string} is already marked as a gift', function (this: AmazonWorld, asin: string) {
  this.fakeAmazon.shop.gifts.add(asin)
})

Given('{string} has no gift box', function (this: AmazonWorld, asin: string) {
  this.fakeAmazon.shop.withoutGiftBox.add(asin)
})

Given('Amazon ignores the gift tick', function (this: AmazonWorld) {
  this.fakeAmazon.shop.ignoresGiftTick = true
})

Then('the stand-in holds {string} as a gift', function (this: AmazonWorld, asin: string) {
  assert.ok(this.fakeAmazon.shop.gifts.has(asin), anyText(this))
})

Then('the stand-in does not hold {string} as a gift', function (this: AmazonWorld, asin: string) {
  assert.ok(!this.fakeAmazon.shop.gifts.has(asin), anyText(this))
})

Then('the gift box was never clicked', function (this: AmazonWorld) {
  assert.equal(this.fakeAmazon.shop.giftClicks, 0)
})

Then('the reply says where the gift tick can be seen', function (this: AmazonWorld) {
  assert.match(anyText(this), /basket page/)
})
