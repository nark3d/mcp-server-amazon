import { EventEmitter } from 'node:events'
import type { Browser } from 'puppeteer'
import { describe, expect, it } from 'vitest'
import { BrowserSession, type OpenBrowser } from './session.js'

class FakePage {
  visited = ''
  sent = 0
  url = (): string => this.visited
  setDefaultTimeout = (): void => undefined
  setUserAgent = (): Promise<void> => Promise.resolve()
  close = (): Promise<void> => Promise.resolve()
  goto(url: string): Promise<void> {
    if (url.includes('broken')) return Promise.reject(new Error('no such page'))
    this.visited = url
    return Promise.resolve()
  }
  createCDPSession(): Promise<{ on: () => void; send: () => Promise<void> }> {
    const send = (): Promise<void> => {
      this.sent += 1
      return Promise.resolve()
    }
    return Promise.resolve({ on: () => undefined, send })
  }
}

class FakeBrowser extends EventEmitter {
  readonly pages: FakePage[] = []
  isOpen = true
  process = (): null => null
  userAgent = (): Promise<string> => Promise.resolve('RealBrowser/1.0')
  newPage(): Promise<FakePage> {
    this.pages.push(new FakePage())
    return Promise.resolve(this.pages.at(-1) as FakePage)
  }
  close(): Promise<void> {
    this.isOpen = false
    this.emit('disconnected')
    return Promise.resolve()
  }
}

function sessionWith(): { session: BrowserSession; started: FakeBrowser[]; modes: string[] } {
  const started: FakeBrowser[] = []
  const modes: string[] = []
  const open: OpenBrowser = (_, mode) => {
    modes.push(mode)
    started.push(new FakeBrowser())
    return Promise.resolve(started.at(-1) as unknown as Browser)
  }
  return { session: new BrowserSession({ profileDir: '/profile', idleMs: 10 }, open), started, modes }
}

const nothing = (): Promise<void> => Promise.resolve()
const CHECKOUT = 'https://www.amazon.co.uk/checkout/p/p-1/gift'

describe('BrowserSession.show', () => {
  it('closes the headless browser and opens the address in a visible one', async () => {
    const { session, started, modes } = sessionWith()
    await session.withPage(nothing)
    expect(await session.show(CHECKOUT)).toBe(CHECKOUT)
    expect(modes).toEqual(['headless', 'visible'])
    expect(started.map(browser => browser.isOpen)).toEqual([false, true])
  })

  it('puts no checkout gate on the page the account holder uses', async () => {
    const { session, started } = sessionWith()
    await session.show(CHECKOUT)
    expect(started[0]?.pages.map(page => page.sent)).toEqual([0])
  })

  it('refuses the tools a page while the window is open', async () => {
    const { session, started } = sessionWith()
    await session.show(CHECKOUT)
    await expect(session.withPage(nothing)).rejects.toMatchObject({ code: 'checkout-window-open' })
    expect(started[0]?.isOpen).toBe(true)
  })

  it('goes back to a headless browser once the account holder closes the window', async () => {
    const { session, started, modes } = sessionWith()
    await session.show(CHECKOUT)
    started[0]?.emit('disconnected')
    await session.withPage(nothing)
    expect(modes).toEqual(['visible', 'headless'])
  })

  it('closes the window when the address does not load', async () => {
    const { session, started } = sessionWith()
    await expect(session.show('https://www.amazon.co.uk/broken')).rejects.toThrow('no such page')
    expect(started[0]?.isOpen).toBe(false)
    await session.withPage(nothing)
  })
})

describe('BrowserSession.inWindow', () => {
  it('closes the headless browser and hands over a visible one on the same profile', async () => {
    const { session, started, modes } = sessionWith()
    await session.withPage(nothing)
    const handed = await session.inWindow(browser => Promise.resolve(browser))
    expect(modes).toEqual(['headless', 'visible'])
    expect(handed).toBe(started[1])
  })

  it('closes its window when the look is over', async () => {
    const { session, started } = sessionWith()
    await session.inWindow(nothing)
    expect(started[0]?.isOpen).toBe(false)
  })

  it('closes its window when the look fails', async () => {
    const { session, started } = sessionWith()
    await expect(session.inWindow(() => Promise.reject(new Error('no page')))).rejects.toThrow('no page')
    expect(started[0]?.isOpen).toBe(false)
  })

  it('gives the tools a headless browser again afterwards', async () => {
    const { session, modes } = sessionWith()
    await session.inWindow(nothing)
    await session.withPage(nothing)
    expect(modes).toEqual(['visible', 'headless'])
  })

  it("leaves the account holder's checkout window alone", async () => {
    const { session, started } = sessionWith()
    await session.show(CHECKOUT)
    await expect(session.inWindow(nothing)).rejects.toMatchObject({ code: 'checkout-window-open' })
    expect(started.map(browser => browser.isOpen)).toEqual([true])
  })
})
