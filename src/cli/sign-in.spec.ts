import { EventEmitter } from 'node:events'
import type { Browser } from 'puppeteer'
import { describe, expect, it } from 'vitest'
import { signIn } from './sign-in.js'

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
  process = (): null => null
  userAgent = (): Promise<string> => Promise.resolve('RealBrowser/1.0')
  newPage = (): Promise<FakePage> => Promise.resolve(this.page)
  pages = (): Promise<FakePage[]> => Promise.resolve([this.page])
  close(): Promise<void> {
    this.connected = false
    return Promise.resolve()
  }
}

const site = { origin: 'https://www.amazon.co.uk', profileDir: '/profile', patience: { timeoutMs: 30, pollMs: 5 } }
const SIGNED_IN = '<span id="nav-link-accountList-nav-line-1">Hello, Sam</span>'
const SIGN_IN_FORM = '<form name="signIn"><input id="ap_email"></form>'

async function run(html: string): Promise<{ outcome: string; browser: FakeBrowser; modes: string[] }> {
  const browser = new FakeBrowser(html)
  const modes: string[] = []
  const outcome = await signIn(site, (_, mode) => {
    modes.push(mode)
    return Promise.resolve(browser as unknown as Browser)
  })
  return { outcome, browser, modes }
}

describe('signIn', () => {
  it('opens a visible window by default, on a page of the marketplace that asks for sign-in', async () => {
    const { browser, modes } = await run(SIGNED_IN)
    expect(modes).toEqual(['visible'])
    expect(browser.page.visited).toBe('https://www.amazon.co.uk/gp/css/order-history')
  })

  it('finishes and closes the window once a signed-in account shows', async () => {
    const { outcome, browser } = await run(SIGNED_IN)
    expect(outcome).toBe('signed-in')
    expect(browser.connected).toBe(false)
  })

  it('types nothing while the sign-in form is showing', async () => {
    const { outcome, browser } = await run(SIGN_IN_FORM)
    expect(outcome).toBe('timed-out')
    expect(browser.page.typed).toBe(0)
  })

  it("says what the browser is, as the server's pages do", async () => {
    const { browser } = await run(SIGNED_IN)
    expect(browser.page.userAgent).toBe('RealBrowser/1.0 Agent/mcp-server-amazon')
  })
})
