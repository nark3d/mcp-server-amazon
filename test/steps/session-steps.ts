import assert from 'node:assert/strict'
import { Before, Given, Then, When } from '@cucumber/cucumber'
import { isRunning, startedBrowsers } from '../support/browser-log.js'
import { eventually } from '../support/eventually.js'
import { FAKE_ASIN } from '../support/fake/search-page.js'
import { assertReplyIsTheBasket } from '../support/basket-reply.js'
import { textOf } from '../support/reply.js'
import { repoSnapshot } from '../support/repo-snapshot.js'
import { signInToFake, untouchedUserAgent } from '../support/seed-profile.js'
import { errorText } from '../support/reply.js'
import type { AmazonWorld } from '../support/world.js'

const ARGUMENTS: Readonly<Record<string, Record<string, unknown>>> = {
  'search-products': { searchTerm: 'kettle' },
  'add-to-cart': { asin: FAKE_ASIN },
}

function argumentsFor(tool: string): Record<string, unknown> {
  return ARGUMENTS[tool] ?? {}
}

async function seedSignedInProfile(world: AmazonWorld): Promise<void> {
  world.ensureConfig()
  await signInToFake(world.profileDir, await world.fakeAmazon.start())
  world.fakeAmazon.forget()
}

async function search(world: AmazonWorld): Promise<void> {
  world.ensureConfig()
  await world.callTool('search-products', argumentsFor('search-products'))
  textOf(world.outcome)
}

function pathsSeen(world: AmazonWorld): string[] {
  return world.fakeAmazon.requests.map(request => request.path)
}

const LONG_ENOUGH_FOR_OVERLAPPING_CALLS_TO_SHOW_MS = 400
const ADDING = ['/gp/cart/view.html', '/dp', '/fake-add-to-basket', '/gp/cart/view.html']
const READING = ['/gp/cart/view.html']
const ONE_CALL_THEN_THE_OTHER = [[...ADDING, ...READING].join(' '), [...READING, ...ADDING].join(' ')]

function assertBasketWasNotReadPartWayThroughAdding(world: AmazonWorld): void {
  const paths = pathsSeen(world).filter(path => ADDING.includes(path))
  assert.ok(ONE_CALL_THEN_THE_OTHER.includes(paths.join(' ')), `the requests arrived as: ${paths.join(', ')}`)
}

Before(function (this: AmazonWorld) {
  this.repoBefore = repoSnapshot()
})

Given('the profile has never been signed in', function (this: AmazonWorld) {
  this.ensureConfig()
})

Given('the profile is signed in', async function (this: AmazonWorld) {
  await seedSignedInProfile(this)
})

Given("the profile's session has expired", async function (this: AmazonWorld) {
  await seedSignedInProfile(this)
  this.fakeAmazon.account.sessionsAreValid = false
})

Given('the server has just made a call', async function (this: AmazonWorld) {
  this.environment.MCP_AMAZON_IDLE_MS = '1500'
  await search(this)
})

Given('the server keeps its browser open on the profile', async function (this: AmazonWorld) {
  this.environment.MCP_AMAZON_IDLE_MS = '600000'
  this.environment.MCP_AMAZON_PROFILE_WAIT_MS = '800'
  await search(this)
})

Given('the server has been idle for longer than the idle timeout', async function (this: AmazonWorld) {
  this.environment.MCP_AMAZON_IDLE_MS = '300'
  await search(this)
  assert.ok(await eventually(() => this.serverLog.includes('Browser closed.')), 'the browser did not close when idle')
})

When('the server starts a browser', async function (this: AmazonWorld) {
  await search(this)
})

When('a client calls {string} three times in a row', async function (this: AmazonWorld, tool: string) {
  for (let turn = 0; turn < 3; turn += 1) textOf(await this.call(tool, argumentsFor(tool)))
})

When('a client calls {string} and {string} at the same moment', async function (this: AmazonWorld, first: string, second: string) {
  this.fakeAmazon.faults.answerDelayMs = LONG_ENOUGH_FOR_OVERLAPPING_CALLS_TO_SHOW_MS
  this.outcomes = await Promise.all([this.call(first, argumentsFor(first)), this.call(second, argumentsFor(second))])
})

Then('the basket is returned without a sign-in page being shown', function (this: AmazonWorld) {
  assertReplyIsTheBasket(this)
  assert.ok(!this.fakeAmazon.sawPath('/ap/signin'), 'the sign-in page was shown')
})

Then('no file is created or changed inside the repository folder', function (this: AmazonWorld) {
  textOf(this.outcome)
  assert.deepEqual(repoSnapshot(), this.repoBefore)
})

Then('the message tells the user to run the login command', function (this: AmazonWorld) {
  assert.match(errorText(this), /Run the login command/)
})

Then('the server types nothing into the sign-in page', function (this: AmazonWorld) {
  assert.ok(this.fakeAmazon.sawPath('/ap/signin'), 'the sign-in page was never shown')
  assert.equal(this.fakeAmazon.typedCount, 0)
})

Then('products are returned', function (this: AmazonWorld) {
  const products = JSON.parse(textOf(this.outcome)) as { asin: string }[]
  assert.equal(products[0]?.asin, FAKE_ASIN)
})

Then('exactly one browser process was started', function (this: AmazonWorld) {
  assert.equal(startedBrowsers(this.serverLog).length, 1)
})

Then('the second call starts only after the first has finished', function (this: AmazonWorld) {
  this.outcomes.forEach(textOf)
  assert.equal(this.fakeAmazon.mostAtOnce, 1, 'the site was asked for two pages at the same moment')
  assertBasketWasNotReadPartWayThroughAdding(this)
})

Then('no browser process is running', async function (this: AmazonWorld) {
  const browsers = startedBrowsers(this.serverLog)
  assert.ok(browsers.length > 0, 'no browser was ever started')
  assert.ok(await eventually(() => !browsers.some(({ pid }) => isRunning(pid))), 'a browser process is still running')
})

Then('the next call starts one again', async function (this: AmazonWorld) {
  await search(this)
  assert.equal(startedBrowsers(this.serverLog).length, 2)
})

Then('it is not started with {string} or {string}', function (this: AmazonWorld, first: string, second: string) {
  const browser = startedBrowsers(this.serverLog).at(0)
  assert.ok(browser !== undefined && browser.args.length > 0, 'the server did not log how it started the browser')
  const forbidden = browser.args.filter(argument => argument.startsWith(first) || argument.startsWith(second))
  assert.deepEqual(forbidden, [])
})

Then("its user agent is the installed browser's own", async function (this: AmazonWorld) {
  const sent = this.fakeAmazon.requests.at(-1)?.userAgent ?? ''
  assert.ok(sent.startsWith(await untouchedUserAgent()), `the site was sent: ${sent}`)
})

Then('its user agent ends with {string}', function (this: AmazonWorld, ending: string) {
  const sent = this.fakeAmazon.requests.map(request => request.userAgent)
  assert.ok(sent.length > 0 && sent.every(userAgent => userAgent.endsWith(` ${ending}`)), `the site was sent: ${sent.join(' | ')}`)
})
