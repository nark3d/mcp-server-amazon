import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { Given, Then, When } from '@cucumber/cucumber'
import { eventually } from '../support/eventually.js'
import type { LoginRun } from '../support/login-run.js'
import type { AmazonWorld } from '../support/world.js'

const CREDENTIALS = { AMAZON_EMAIL: 'sentinel-email@example.test', AMAZON_PASSWORD: 'sentinel-password-4f9a' }
const A_VISIBLE_WINDOW_TAKES = 300

function loginOf(world: AmazonWorld): LoginRun {
  assert.ok(world.login !== undefined, 'the login command was not run')
  return world.login
}

async function finishAfterSignIn(world: AmazonWorld): Promise<void> {
  const login = loginOf(world)
  assert.ok(login.isRunning, `the command finished before anyone signed in: ${login.output}`)
  world.fakeAmazon.account.userIsReady = true
  assert.equal(await login.finished, 0, login.output)
}

function sourceFiles(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true, recursive: true })
    .filter(entry => entry.isFile())
    .map(entry => join(entry.parentPath, entry.name))
}

Given('the environment has AMAZON_EMAIL and AMAZON_PASSWORD set', function (this: AmazonWorld) {
  this.ensureConfig()
  Object.assign(this.environment, CREDENTIALS)
})

Given("Amazon's sign-in cookie has no expiry date", function (this: AmazonWorld) {
  this.fakeAmazon.account.cookieLifetime = 'session'
})

Given('the user has signed in through the login window', async function (this: AmazonWorld) {
  this.ensureConfig()
  await this.runLogin()
  assert.ok(await eventually(() => this.fakeAmazon.sawPath('/ap/signin'), A_VISIBLE_WINDOW_TAKES))
  await finishAfterSignIn(this)
  this.fakeAmazon.forget()
})

When('the user runs the login command', async function (this: AmazonWorld) {
  await this.runLogin()
})

Then('a visible browser window opens on the sign-in page of the configured marketplace', async function (this: AmazonWorld) {
  const login = loginOf(this)
  const opened = await eventually(() => this.fakeAmazon.sawPath('/ap/signin'), A_VISIBLE_WINDOW_TAKES)
  assert.ok(opened, `the sign-in page was never opened: ${login.output}`)
  const userAgent = this.fakeAmazon.requests.find(request => request.path === '/ap/signin')?.userAgent ?? ''
  assert.ok(!userAgent.includes('Headless'), `the browser that opened the page has no window: ${userAgent}`)
  assert.match(login.output, /Opening a browser window on http:\/\/127\.0\.0\.1/)
})

Then('the command types nothing into the page', async function (this: AmazonWorld) {
  await sleep(1500)
  assert.equal(this.fakeAmazon.typedCount, 0)
})

Then('the command finishes once the page shows a signed-in account', async function (this: AmazonWorld) {
  await finishAfterSignIn(this)
  assert.equal(this.fakeAmazon.typedCount, 0)
})

Then('the command does not read either variable', async function (this: AmazonWorld) {
  await eventually(() => this.fakeAmazon.sawPath('/ap/signin'), A_VISIBLE_WINDOW_TAKES)
  await finishAfterSignIn(this)
  assert.equal(this.fakeAmazon.typedCount, 0, 'something was typed into the sign-in page')
  const sent = `${this.fakeAmazon.seenText}\n${loginOf(this).output}`
  for (const value of Object.values(CREDENTIALS)) assert.ok(!sent.includes(value), 'a credential left the environment')
  const source = sourceFiles('src').map(file => readFileSync(file, 'utf8')).join('\n')
  for (const name of Object.keys(CREDENTIALS)) assert.ok(!source.includes(name), `the source mentions ${name}`)
})

Then('the command fails with a message to wait five minutes or close the session that used the tools', async function (this: AmazonWorld) {
  const login = loginOf(this)
  assert.equal(await login.finished, 1, login.output)
  assert.match(login.output, /Wait five minutes.* or close the session that used them/)
})
