import assert from 'node:assert/strict'
import { Given, Then, When } from '@cucumber/cucumber'
import { assertReplyIsTheBasket } from '../support/basket-reply.js'
import { line } from '../support/fake/shop.js'
import { errorText, textOf } from '../support/reply.js'
import { SpacedCheckout } from '../support/spaced-checkout.js'
import type { AmazonWorld } from '../support/world.js'

const SHORTEST_PAUSE_THE_TEST_SERVER_TAKES_MS = 150
const FALLBACK_LOG = '[INFO] Fallback selector used for a button: input[name="submit.add-to-cart"]'

function pathsOf(world: AmazonWorld): string[] {
  return world.fakeAmazon.requests.map(request => request.path)
}

function gaps(world: AmazonWorld): number[] {
  const times = world.fakeAmazon.pageRequests.map(request => request.at)
  return times.slice(1).map((at, index) => at - times[index])
}

Given('Amazon answers with a robot-check page', function (this: AmazonWorld) {
  this.fakeAmazon.faults.answersWithRobotCheck = true
})

Given('Amazon fails the first request with a server error and then recovers', function (this: AmazonWorld) {
  this.fakeAmazon.faults.serverErrorsLeft = 1
})

Given('Amazon fails every request with a server error', function (this: AmazonWorld) {
  this.fakeAmazon.faults.serverErrorsLeft = Number.POSITIVE_INFINITY
})

Given('Amazon times out after the add-to-basket click for {string}', function (this: AmazonWorld, asin: string) {
  this.fakeAmazon.shop.addOutcomes.set(asin, 'adds-but-never-answers')
})

Given("Amazon's product page uses the alternative add-to-basket button", function (this: AmazonWorld) {
  this.fakeAmazon.shop.usualKind = 'alternative-button'
})

Given("Amazon's product page has no add-to-basket button the server knows", function (this: AmazonWorld) {
  this.fakeAmazon.shop.usualKind = 'unknown-button'
})

Given("Amazon's basket page takes {int} seconds to show its items", function (this: AmazonWorld, seconds: number) {
  this.fakeAmazon.shop.basket = [line('B0TESTAAA1'), line('B0TESTAAA3', 2)]
  this.fakeAmazon.faults.basketShowsItemsAfterMs = seconds * 1000
})

Given('a checkout in a folder whose path contains a space', function (this: AmazonWorld) {
  this.checkout = new SpacedCheckout()
  assert.match(this.checkout.folder, / /)
})

When('the project is built and the server is started', async function (this: AmazonWorld) {
  assert.ok(this.checkout !== undefined, 'there is no checkout to build')
  this.checkout.build()
  this.serverArguments = [this.checkout.builtServer]
  await this.listTools()
})

Then("a client can list the server's tools", function (this: AmazonWorld) {
  assert.ok(this.toolNames.includes('search-products'), `the tools were: ${this.toolNames.join(', ')}`)
})

Then('the message tells the user to open Amazon in the login window and complete the check', function (this: AmazonWorld) {
  assert.match(errorText(this), /Run the login command.*open Amazon in the login window.*complete the check/)
})

Then('the server clicks and types nothing on that page', function (this: AmazonWorld) {
  assert.deepEqual(pathsOf(this), ['/s'])
  assert.equal(this.fakeAmazon.typedCount + this.fakeAmazon.clickedCount, 0)
})

Then('the call is not retried', function (this: AmazonWorld) {
  assert.equal(this.fakeAmazon.pageRequests.length, 1)
})

Then('{int} requests were made with a pause between them', function (this: AmazonWorld, count: number) {
  assert.equal(this.fakeAmazon.pageRequests.length, count)
  assert.ok(gaps(this).every(gap => gap >= SHORTEST_PAUSE_THE_TEST_SERVER_TAKES_MS), `the gaps were ${gaps(this).join(', ')} ms`)
})

Then('{int} requests were made', function (this: AmazonWorld, count: number) {
  assert.equal(this.fakeAmazon.pageRequests.length, count)
})

Then('the add-to-basket click happened once', function (this: AmazonWorld) {
  assert.equal(this.fakeAmazon.shop.addClicks, 1)
})

Then('the outcome is decided by reading the basket', function (this: AmazonWorld) {
  assert.deepEqual(pathsOf(this).slice(-2), ['/fake-add-to-basket', '/gp/cart/view.html'])
  assert.match(textOf(this.outcome), /The basket quantity is 1\./)
})

Then('the server log names the fallback selector that matched', function (this: AmazonWorld) {
  assert.ok(this.serverLog.includes(FALLBACK_LOG), `the server log was: ${this.serverLog}`)
})

Then('the tool result is flagged as an error', function (this: AmazonWorld) {
  errorText(this)
})

Then('the basket items are returned', function (this: AmazonWorld) {
  assert.equal(this.fakeAmazon.shop.basket.length, 2)
  assertReplyIsTheBasket(this)
})
