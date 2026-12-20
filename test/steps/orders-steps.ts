import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { Given, Then } from '@cucumber/cucumber'
import { anyText, replyOf, textOf } from '../support/reply.js'
import { repoSnapshot } from '../support/repo-snapshot.js'
import type { AmazonWorld } from '../support/world.js'

interface OrderReply {
  readonly number: string
  readonly date: string
  readonly total: unknown
  readonly status: string
  readonly items: unknown[]
  readonly delivery?: { name: string; address: string }
}

const THE_SERVER_KEEPS = new Set(['config.json', 'profile', 'profile.lock'])

const ITEMS = [
  { title: 'Test Kettle', asin: 'B0TESTAAA1' },
  { title: 'Test Mug', asin: 'B0TESTAAA3' },
]

function orders(world: AmazonWorld): OrderReply[] {
  return replyOf(world) as OrderReply[]
}

function diagnosticsFolder(world: AmazonWorld): string {
  return join(dirname(world.configFile), 'diagnostics')
}

Given('the account has an order {string} delivered to {string}', function (this: AmazonWorld, number: string, delivery: string) {
  const [recipient, street] = delivery.split(', ')
  this.fakeAmazon.catalogue.orders = [{ number, recipient, street }]
})

Given('the account has no orders', function (this: AmazonWorld) {
  this.fakeAmazon.catalogue.orders = []
})

Then('the order {string} is returned with its date, total, status and items', function (this: AmazonWorld, number: string) {
  const expected = { number, date: '20 December 2026', total: { amount: 31.49, currency: 'GBP' }, status: 'Delivered 22 December', items: ITEMS }
  assert.deepEqual(orders(this), [expected])
})

Then('the reply contains neither {string} nor {string}', function (this: AmazonWorld, first: string, second: string) {
  const reply = textOf(this.outcome)
  assert.ok(!reply.includes(first) && !reply.includes(second), reply)
})

Then("the order's delivery name is {string}", function (this: AmazonWorld, name: string) {
  assert.deepEqual(orders(this)[0]?.delivery, { name, address: '1 Test Street, Testtown, TE5 7ST, United Kingdom' })
})

Then('the result says no orders were found', function (this: AmazonWorld) {
  assert.match(anyText(this), /No orders were found/)
})

Then('no page content is written to disk', function (this: AmazonWorld) {
  textOf(this.outcome)
  assert.ok(!existsSync(diagnosticsFolder(this)), 'a diagnostics folder was created')
  assert.deepEqual(readdirSync(dirname(this.configFile)).filter(name => !THE_SERVER_KEEPS.has(name)), [])
  assert.deepEqual(repoSnapshot(), this.repoBefore)
})

Then('the saved page is in the diagnostics folder beside the config file', function (this: AmazonWorld) {
  textOf(this.outcome)
  const saved = readdirSync(diagnosticsFolder(this))
  assert.equal(saved.length, 1, `the diagnostics folder holds: ${saved.join(', ')}`)
  assert.match(saved[0], /order-history.*\.html$/)
  assert.ok(readFileSync(join(diagnosticsFolder(this), saved[0]), 'utf8').includes('000-0000000-0000001'))
})
