import assert from 'node:assert/strict'
import { Then, When, type DataTable } from '@cucumber/cucumber'
import { eventually } from '../support/eventually.js'
import type { AmazonWorld } from '../support/world.js'

export function errorText(world: AmazonWorld): string {
  const { outcome } = world
  assert.ok(outcome?.kind === 'result', 'the call was expected to return a tool result')
  assert.equal(outcome.result.isError, true, 'the tool result should be flagged as an error')
  return outcome.result.content.map(part => (part.type === 'text' ? part.text : '')).join('')
}

When("a client lists the server's tools", async function (this: AmazonWorld) {
  await this.listTools()
})

When('a client calls {string}', async function (this: AmazonWorld, tool: string) {
  await this.callTool(tool, {})
})

When('a client calls {string} with search term {string}', async function (this: AmazonWorld, tool: string, term: string) {
  await this.callTool(tool, { searchTerm: term })
})

Then('the tools are exactly:', function (this: AmazonWorld, table: DataTable) {
  assert.deepEqual(this.toolNames, table.raw().flat())
})

Then('no tool named {string} is listed', function (this: AmazonWorld, tool: string) {
  assert.ok(!this.toolNames.includes(tool), `${tool} should not be listed`)
})

Then(/^the tool "([^"]+)" is (listed|not listed)$/, function (this: AmazonWorld, tool: string, state: string) {
  assert.equal(this.toolNames.includes(tool), state === 'listed')
})

Then('calling {string} fails with an unknown-tool error', async function (this: AmazonWorld, tool: string) {
  await this.callTool(tool, {})
  assert.equal(this.outcome?.kind, 'rejected')
  assert.match(this.outcome.message, new RegExp(`Tool ${tool} not found`))
})

Then('the server log says ordering is enabled in config but not built', async function (this: AmazonWorld) {
  const found = await eventually(() => this.serverLog.includes('ordering is enabled in the config but is not built'))
  assert.ok(found, `the server log was: ${this.serverLog}`)
})

Then('the call fails with an error naming the config file path to create', function (this: AmazonWorld) {
  assert.ok(errorText(this).includes(this.configFile))
})

Then('the call fails with an error naming the invalid setting', function (this: AmazonWorld) {
  assert.match(errorText(this), /^\[not-configured\] Invalid setting in the config file\. "/)
})

Then('the call fails with error code {string}', function (this: AmazonWorld, code: string) {
  assert.ok(errorText(this).startsWith(`[${code}] `), `the error was: ${errorText(this)}`)
})

Then('no request is made to Amazon', function (this: AmazonWorld) {
  assert.equal(this.fakeAmazon.requestCount, 0)
})
