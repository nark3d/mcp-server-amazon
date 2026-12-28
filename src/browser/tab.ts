import type { Page } from 'puppeteer'
import type { KeepPage } from '../diagnostics/page-keeper.js'
import type { Pacer } from '../pacing/pacer.js'
import { pageKind } from '../pages/page-kind.js'
import { openPage } from './open-page.js'
import { retrying } from './retrying.js'
import { waitUntilShown } from './shown.js'
import { isSignedOut, refuseUnusable } from './visit.js'

const SETTLE_MS = 10_000

export interface Manners {
  readonly pacer: Pacer
  readonly retryPauses: readonly number[]
  readonly keepPage: KeepPage
}

export class Tab {
  constructor(
    readonly page: Page,
    private readonly manners: Manners,
  ) {}

  open(url: string): Promise<void> {
    return retrying(async () => {
      await this.manners.pacer.takeTurn()
      await openPage(this.page, url)
    }, this.manners.retryPauses).catch((error: unknown) => this.keepARefusedPage(error))
  }

  private async keepARefusedPage(error: unknown): Promise<never> {
    if (isSignedOut(error)) await this.keep()
    throw error
  }

  async follow(url: string): Promise<void> {
    await this.manners.pacer.takeTurn()
    await this.page.goto(url, { waitUntil: 'domcontentloaded' }).catch(() => undefined)
    refuseUnusable(pageKind(await this.page.content().catch(() => '')))
  }

  async settle(selector: string): Promise<void> {
    await this.page.waitForSelector(selector, { timeout: SETTLE_MS }).catch(() => undefined)
  }

  settleShown(selector: string): Promise<void> {
    return waitUntilShown(this.page, selector, SETTLE_MS)
  }

  async keep(): Promise<void> {
    this.manners.keepPage(this.page.url(), await this.page.content().catch(() => ''))
  }

  async read(url: string, readySelector: string): Promise<string> {
    await this.open(url)
    await this.settle(readySelector)
    const html = await this.page.content()
    this.manners.keepPage(url, html)
    return html
  }
}
