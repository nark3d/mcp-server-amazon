import { EventEmitter } from 'node:events'
import { setTimeout as sleep } from 'node:timers/promises'
import type { Browser } from 'puppeteer'
import { describe, expect, it, vi } from 'vitest'
import { BrowserSession, type OpenBrowser } from './session.js'

class FakePage {
  closed = false
  userAgent = ''
  setDefaultTimeout = vi.fn()
  readonly sentToBrowser: { method: string; params?: unknown }[] = []
  createCDPSession(): Promise<{ on: () => void; send: (method: string, params?: unknown) => Promise<void> }> {
    const send = (method: string, params?: unknown): Promise<void> => {
      this.sentToBrowser.push({ method, params })
      return Promise.resolve()
    }
    return Promise.resolve({ on: () => undefined, send })
  }
  setUserAgent(userAgent: string): Promise<void> {
    this.userAgent = userAgent
    return Promise.resolve()
  }
  close(): Promise<void> {
    this.closed = true
    return Promise.resolve()
  }
}

class FakeBrowser extends EventEmitter {
  readonly pages: FakePage[] = []
  process = (): null => null
  userAgent = (): Promise<string> => Promise.resolve('RealBrowser/1.0')
  newPage(): Promise<FakePage> {
    this.pages.push(new FakePage())
    return Promise.resolve(this.pages.at(-1) as FakePage)
  }
  close(): Promise<void> {
    this.emit('disconnected')
    return Promise.resolve()
  }
}

function sessionWith(idleMs: number): { session: BrowserSession; started: FakeBrowser[]; modes: string[] } {
  const started: FakeBrowser[] = []
  const modes: string[] = []
  const open: OpenBrowser = (_, mode) => {
    modes.push(mode)
    started.push(new FakeBrowser())
    return Promise.resolve(started.at(-1) as unknown as Browser)
  }
  return { session: new BrowserSession({ profileDir: '/profile', idleMs }, open), started, modes }
}

const nothing = (): Promise<void> => Promise.resolve()

describe('BrowserSession', () => {
  it('starts no browser until a page is asked for', () => {
    expect(sessionWith(1000).started).toHaveLength(0)
  })

  it('starts one headless browser and reuses it for later calls', async () => {
    const { session, started, modes } = sessionWith(1000)
    await session.withPage(nothing)
    await session.withPage(nothing)
    expect(modes).toEqual(['headless'])
    expect(started[0]?.pages).toHaveLength(2)
  })

  it('blocks every checkout address on each page it opens', async () => {
    const { session, started } = sessionWith(60_000)
    await session.withPage(() => Promise.resolve())
    const sent = started.flatMap(browser => browser.pages).flatMap(page => page.sentToBrowser)
    const patterns = [{ urlPattern: '*/gp/buy/*' }, { urlPattern: '*/checkout/*' }]
    expect(sent).toContainEqual({ method: 'Fetch.enable', params: { patterns } })
    await session.close()
  })

  it("gives each page the browser's own user agent with the tool's name added", async () => {
    const { session } = sessionWith(1000)
    const userAgent = await session.withPage(page => Promise.resolve((page as unknown as FakePage).userAgent))
    expect(userAgent).toBe('RealBrowser/1.0 Agent/mcp-server-amazon')
  })

  it('closes the page when the call fails, and leaves the browser open', async () => {
    const { session, started } = sessionWith(1000)
    await expect(session.withPage(() => Promise.reject(new Error('no basket')))).rejects.toThrow('no basket')
    expect(started[0]?.pages[0]?.closed).toBe(true)
    await session.withPage(nothing)
    expect(started).toHaveLength(1)
  })

  it('does not let two calls use the browser at once', async () => {
    const { session } = sessionWith(1000)
    const events: string[] = []
    const use = (name: string) => async (): Promise<void> => {
      events.push(`${name} starts`)
      await sleep(10)
      events.push(`${name} ends`)
    }
    await Promise.all([session.withPage(use('first')), session.withPage(use('second'))])
    expect(events).toEqual(['first starts', 'first ends', 'second starts', 'second ends'])
  })

  it('closes the browser once idle and starts another for the next call', async () => {
    const { session, started } = sessionWith(10)
    const closed = vi.fn()
    await session.withPage(nothing)
    started[0]?.on('disconnected', closed)
    await sleep(60)
    expect(closed).toHaveBeenCalledOnce()
    await session.withPage(nothing)
    expect(started).toHaveLength(2)
  })

  it('starts another browser after the first one goes away by itself', async () => {
    const { session, started } = sessionWith(1000)
    await session.withPage(nothing)
    started[0]?.emit('disconnected')
    await session.withPage(nothing)
    expect(started).toHaveLength(2)
  })

  it('closes the browser when told to', async () => {
    const { session, started } = sessionWith(1000)
    const closed = vi.fn()
    await session.withPage(nothing)
    started[0]?.on('disconnected', closed)
    await session.close()
    expect(closed).toHaveBeenCalledOnce()
  })
})
