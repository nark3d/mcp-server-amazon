import type { Browser, Page } from 'puppeteer'
import { blockCheckout } from '../checkout/block-checkout.js'
import { ToolError } from '../tools/tool-error.js'
import { CallQueue } from './call-queue.js'
import { closeFirmly } from './close-firmly.js'
import type { WindowMode } from './launch-options.js'
import { openBrowser } from './open-browser.js'
import { showPage } from './show-page.js'
import { identify } from './user-agent.js'

const PAGE_TIMEOUT_MS = 30_000
const TIME_TO_SAVE_THE_SESSION_MS = 10_000
const WINDOW_IS_OPEN =
  'The checkout window is open, and the tools wait while the account holder uses it. Closing the window frees them.'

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
  private isShowing = false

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

  show(url: string): Promise<string> {
    return this.queue.run(async () => {
      await this.close()
      const browser = await this.start('visible')
      this.browser = browser
      this.isShowing = true
      return showPage(browser, url).catch((error: unknown) => this.closeAfter(error))
    })
  }

  inWindow<T>(look: (browser: Browser) => Promise<T>): Promise<T> {
    return this.queue.run(async () => {
      if (this.isShowing) throw new ToolError('checkout-window-open', WINDOW_IS_OPEN)
      await this.close()
      const browser = await this.start('visible')
      return look(browser).finally(() => closeFirmly(browser, TIME_TO_SAVE_THE_SESSION_MS))
    })
  }

  async close(): Promise<void> {
    clearTimeout(this.idleTimer)
    const { browser } = this
    this.browser = undefined
    this.isShowing = false
    if (browser !== undefined) await closeFirmly(browser)
  }

  private async newPage(): Promise<Page> {
    if (this.isShowing) throw new ToolError('checkout-window-open', WINDOW_IS_OPEN)
    this.browser ??= await this.start('headless')
    const page = await this.browser.newPage()
    page.setDefaultTimeout(PAGE_TIMEOUT_MS)
    await identify(page, this.browser)
    await blockCheckout(page)
    return page
  }

  private async closeAfter(error: unknown): Promise<never> {
    await this.close()
    throw error
  }

  private async start(mode: WindowMode): Promise<Browser> {
    const browser = await this.open(this.settings.profileDir, mode)
    const description = describeProcess(browser)
    console.error(`[INFO] Browser started. ${description}`)
    browser.once('disconnected', () => {
      console.error(`[INFO] Browser closed. ${description}`)
      this.forget(browser)
    })
    return browser
  }

  private forget(browser: Browser): void {
    if (this.browser !== browser) return
    this.browser = undefined
    this.isShowing = false
  }

  private closeWhenIdle(): void {
    this.idleTimer = setTimeout(() => {
      void this.queue.run(() => this.close())
    }, this.settings.idleMs)
    this.idleTimer.unref()
  }
}
