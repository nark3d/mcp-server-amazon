import { EventEmitter } from 'node:events'
import type { Browser } from 'puppeteer'
import { describe, expect, it } from 'vitest'
import { sessionRenewer, type WindowOpener } from './renew-session.js'

class FakePage {
  visited = ''
  typed = 0
  userAgent = ''
  constructor(private readonly html: string) {}
  setUserAgent(userAgent: string): Promise<void> {
    this.userAgent = userAgent
    return Promise.resolve()
  }
  goto(url: string): Promise<void> {
    this.visited = url
    return Promise.resolve()
  }
  type(): Promise<void> {
    this.typed += 1
    return Promise.resolve()
  }
  content = (): Promise<string> => Promise.resolve(this.html)
}

class FakeBrowser extends EventEmitter {
  connected = true
  readonly page: FakePage
  constructor(html: string) {
    super()
    this.page = new FakePage(html)
  }
  userAgent = (): Promise<string> => Promise.resolve('RealBrowser/1.0')
  newPage = (): Promise<FakePage> => Promise.resolve(this.page)
  pages = (): Promise<FakePage[]> => Promise.resolve([this.page])
}

const renewal = { origin: 'https://www.amazon.co.uk', patience: { timeoutMs: 30, pollMs: 5 } }
const SIGNED_IN = '<span id="nav-link-accountList-nav-line-1">Hello, Sam</span>'
const SIGN_IN_FORM = '<form name="signIn"><input id="ap_password"></form>'

function windowOn(browser: FakeBrowser): WindowOpener {
  return { inWindow: use => use(browser as unknown as Browser) }
}

const noWindow: WindowOpener = { inWindow: () => Promise.reject(new Error('no display')) }

describe('sessionRenewer', () => {
  it('opens the page the login command opens, the one that needs an account', async () => {
    const browser = new FakeBrowser(SIGNED_IN)
    await sessionRenewer(windowOn(browser), renewal)()
    expect(browser.page.visited).toBe('https://www.amazon.co.uk/gp/css/order-history')
  })

  it('says the session is renewed once the window shows the account', async () => {
    expect(await sessionRenewer(windowOn(new FakeBrowser(SIGNED_IN)), renewal)()).toBe(true)
  })

  it('says the session is not renewed when the window still shows the sign-in form', async () => {
    expect(await sessionRenewer(windowOn(new FakeBrowser(SIGN_IN_FORM)), renewal)()).toBe(false)
  })

  it('types nothing into the sign-in form', async () => {
    const browser = new FakeBrowser(SIGN_IN_FORM)
    await sessionRenewer(windowOn(browser), renewal)()
    expect(browser.page.typed).toBe(0)
  })

  it('says what the browser is, as every other page does', async () => {
    const browser = new FakeBrowser(SIGNED_IN)
    await sessionRenewer(windowOn(browser), renewal)()
    expect(browser.page.userAgent).toBe('RealBrowser/1.0 Agent/mcp-server-amazon')
  })

  it('says the session is not renewed when no window can be opened', async () => {
    expect(await sessionRenewer(noWindow, renewal)()).toBe(false)
  })
})
