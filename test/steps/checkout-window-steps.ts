import assert from 'node:assert/strict'
import { Then } from '@cucumber/cucumber'
import type { SeenRequest } from '../support/fake-amazon.js'
import { anyText, textOf } from '../support/reply.js'
import type { AmazonWorld } from '../support/world.js'

function fromAWindow(world: AmazonWorld): SeenRequest[] {
  return world.fakeAmazon.pageRequests.filter(request => !request.userAgent.includes('Headless'))
}

Then('a visible browser window is on the checkout that holds the message', function (this: AmazonWorld) {
  assert.ok(!anyText(this).startsWith('['), `${anyText(this)}\n${this.serverLog}`)
  const held = `/checkout/p/${String(this.fakeAmazon.shop.purchases.at(-1)?.id)}/gift`
  const shown = fromAWindow(this).map(request => request.url)
  assert.ok(shown.some(url => url.includes(held)), `the window asked for: ${JSON.stringify(shown)}`)
})

Then('the reply says the account holder pays in the window', function (this: AmazonWorld) {
  assert.match(anyText(this), /pays in that window\. The server types and clicks nothing there/)
})

Then('the window asks Amazon for that page and nothing else', function (this: AmazonWorld) {
  const asked = fromAWindow(this).map(({ method, path }) => `${method} ${path}`)
  assert.deepEqual(asked, ['GET /checkout/p/gift'])
})

Then('the tools work again', async function (this: AmazonWorld) {
  await this.callTool('get-cart-content', {})
  textOf(this.outcome)
})
