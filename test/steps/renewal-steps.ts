import assert from 'node:assert/strict'
import { Given, Then } from '@cucumber/cucumber'
import { assertReplyIsTheBasket } from '../support/basket-reply.js'
import { errorText } from '../support/reply.js'
import type { AmazonWorld } from '../support/world.js'

const PAGE_THAT_NEEDS_AN_ACCOUNT = '/gp/css/order-history'

function lookedInAWindow(world: AmazonWorld): boolean {
  const looks = world.fakeAmazon.requests.filter(request => request.path === PAGE_THAT_NEEDS_AN_ACCOUNT)
  return looks.some(request => !request.userAgent.includes('Headless'))
}

Given('Amazon asks a browser with no window to sign in until a window has shown the account', function (this: AmazonWorld) {
  this.fakeAmazon.account.windowless = 'after-a-window'
})

Given('Amazon asks a browser with no window to sign in whatever a window has shown', function (this: AmazonWorld) {
  this.fakeAmazon.account.windowless = 'never'
})

Then('the basket is returned after the server looked in a window of its own', function (this: AmazonWorld) {
  assertReplyIsTheBasket(this)
  assert.ok(lookedInAWindow(this), 'no window of the server opened the page that needs an account')
})

Then('the message says the server could not get the account shown in a window of its own', function (this: AmazonWorld) {
  assert.match(errorText(this), /could not get the account shown in a window of its own/)
})

Then('the message says the login command is not needed', function (this: AmazonWorld) {
  assert.match(errorText(this), /The session is good, so the login command is not needed/)
  assert.ok(lookedInAWindow(this), 'no window of the server opened the page that needs an account')
})
