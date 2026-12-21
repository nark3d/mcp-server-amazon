import assert from 'node:assert/strict'
import { Given, Then, When } from '@cucumber/cucumber'
import { anyText, replyOf } from '../support/reply.js'
import type { AmazonWorld } from '../support/world.js'

const DELIVERY_ADDRESS_PAGES = new Set(['/checkout/entry/cart', '/checkout/p/gift', '/checkout/p/itemselect', '/checkout/p/set/ship-to-multi'])
const CHECKOUT_ADDRESS = /^\/(gp\/buy|checkout)\//

interface DeliveryReply {
  readonly items: { asin: string; address: string | null }[]
  readonly savedAddresses: string[]
}

function asShown(address: string): string {
  return address.replace(', ', ' ')
}

Given('the address book holds {string} and {string}', function (this: AmazonWorld, first: string, second: string) {
  this.fakeAmazon.shop.addressBook = [first, second]
})

Given('Amazon does not keep delivery addresses', function (this: AmazonWorld) {
  this.fakeAmazon.shop.keepsDeliveryAddresses = false
})

When('a client sets the delivery address {string} for {string}', async function (this: AmazonWorld, address: string, asin: string) {
  await this.callTool('set-delivery-address', { asin, address })
})

Then('the reply sends {string} to {string}', function (this: AmazonWorld, asin: string, address: string) {
  const item = (replyOf(this) as DeliveryReply).items.find(candidate => candidate.asin === asin)
  assert.equal(item?.address, asShown(address))
})

Then('the reply lists the saved address {string}', function (this: AmazonWorld, address: string) {
  assert.ok((replyOf(this) as DeliveryReply).savedAddresses.includes(asShown(address)), anyText(this))
})

Then('the stand-in delivers {string} to {string}', function (this: AmazonWorld, asin: string, address: string) {
  assert.equal(this.fakeAmazon.shop.deliveryOf(asin), address, anyText(this))
})

Then('the reply says the item now goes to {string}', function (this: AmazonWorld, address: string) {
  assert.ok(anyText(this).includes(`will be delivered to: ${asShown(address)}`), anyText(this))
})

Then('only the delivery address pages of checkout were requested', function (this: AmazonWorld) {
  const asked = this.fakeAmazon.requests.map(request => request.path).filter(path => CHECKOUT_ADDRESS.test(path))
  assert.ok(asked.length > 0, 'checkout was never entered')
  assert.deepEqual(asked.filter(path => !DELIVERY_ADDRESS_PAGES.has(path)), [])
})
