import type { Page } from 'puppeteer'
import type { Tab } from '../browser/tab.js'
import type { Asin } from '../domain/asin.js'
import { GIFT_BOX } from '../pages/basket-selectors.js'
import type { Site } from '../tools/site.js'
import { ToolError } from '../tools/tool-error.js'
import { basketPageChanged, basketRow } from './basket-row.js'
import { giftFlagOf } from './gift-flag.js'
import { readBasket } from './read-basket.js'

const BASKET_UPDATE_MS = 10_000

export interface GiftMark {
  readonly asin: Asin
  readonly isGift: boolean
}

export interface GiftOutcome extends GiftMark {
  readonly changed: boolean
}

async function tickGiftBox(page: Page, asin: Asin): Promise<void> {
  const box = await (await basketRow(page, asin)).$(GIFT_BOX)
  if (box === null) throw basketPageChanged('gift box for that item')
  const updated = page.waitForResponse(response => response.request().method() !== 'GET', { timeout: BASKET_UPDATE_MS })
  await box.evaluate(input => {
    ;(input as HTMLElement).click()
  })
  await updated.catch(() => undefined)
}

export async function markGift(tab: Tab, site: Site, wanted: GiftMark): Promise<GiftOutcome> {
  const before = giftFlagOf(await readBasket(tab, site), wanted.asin)
  if (before === wanted.isGift) return { ...wanted, changed: false }
  await tickGiftBox(tab.page, wanted.asin)
  const after = giftFlagOf(await readBasket(tab, site), wanted.asin)
  if (after !== wanted.isGift) throw new ToolError('not-verified', `Amazon did not change the gift box for ${wanted.asin}.`)
  return { ...wanted, changed: true }
}
