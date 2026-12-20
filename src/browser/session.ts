import type { Browser, Page } from 'puppeteer'
import { blockCheckout } from '../checkout/block-checkout.js'
import { CallQueue } from './call-queue.js'
import { closeFirmly } from './close-firmly.js'
import type { WindowMode } from './launch-options.js'
import { openBrowser } from './open-browser.js'
import { identify } from './user-agent.js'

const PAGE_TIMEOUT_MS = 30_000

export interface SessionSettings {
  readonly profileDir: string
  readonly idleMs: number
}

export type OpenBrowser = (profileDir: string, mode: WindowMode) => Promise<Browser>

function describeProcess(browser: Browser): string {
  const child = browser.process()
  return `pid=${String(child?.pid)} args=${JSON.stringify(child?.spawnargs.slice(1))}`
}

export class BrowserSession {
  private readonly queue = new CallQueue()
  private browser: Browser | undefined
  private idleTimer: NodeJS.Timeout | undefined

  constructor(
    private readonly settings: SessionSettings,
    private readonly open: OpenBrowser = openBrowser,
  ) {}

  withPage<T>(use: (page: Page) => Promise<T>): Promise<T> {
    return this.queue.run(async () => {
      clearTimeout(this.idleTimer)
      const page = await this.newPage()
      try {
        return await use(page)
      } finally {
        await page.close().catch(() => undefined)
        this.closeWhenIdle()
      }
    })
  }

  async close(): Promise<void> {
    clearTimeout(this.idleTimer)
    const { browser } = this
    this.browser = undefined
    if (browser !== undefined) await closeFirmly(browser)
  }

  private async newPage(): Promise<Page> {
    this.browser ??= await this.start()
    const page = await this.browser.newPage()
    page.setDefaultTimeout(PAGE_TIMEOUT_MS)
    await identify(page, this.browser)
    await blockCheckout(page, 'none')
    return page
  }

  private async start(): Promise<Browser> {
    const browser = await this.open(this.settings.profileDir, 'headless')
    const description = describeProcess(browser)
    console.error(`[INFO] Browser started. ${description}`)
    browser.once('disconnected', () => {
      console.error(`[INFO] Browser closed. ${description}`)
      this.forget(browser)
    })
    return browser
  }

  private forget(browser: Browser): void {
    if (this.browser === browser) this.browser = undefined
  }

  private closeWhenIdle(): void {
    this.idleTimer = setTimeout(() => {
      void this.queue.run(() => this.close())
    }, this.settings.idleMs)
    this.idleTimer.unref()
  }
}
