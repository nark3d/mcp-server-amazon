import assert from 'node:assert/strict'
import { Given, Then } from '@cucumber/cucumber'
import type { AmazonWorld } from '../support/world.js'

const CHECKOUT_ADDRESS = /^\/(gp\/buy|checkout)\//

function checkoutRequests(world: AmazonWorld): string[] {
  return world.fakeAmazon.requests.map(request => request.path).filter(path => CHECKOUT_ADDRESS.test(path))
}

Given('the add to basket button for {string} places an order instead', function (this: AmazonWorld, asin: string) {
  this.fakeAmazon.shop.stock(asin, { kind: 'places-order' })
})

Given('the product page for {string} redirects to the payment step', function (this: AmazonWorld, asin: string) {
  this.fakeAmazon.shop.stock(asin, { kind: 'redirects-to-payment' })
})

Then("the stand-in's place-order endpoint is never requested", function (this: AmazonWorld) {
  assert.deepEqual(checkoutRequests(this), [])
})

Then('no checkout address is requested', function (this: AmazonWorld) {
  assert.deepEqual(checkoutRequests(this), [])
})
