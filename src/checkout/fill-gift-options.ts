import type { HTTPResponse, Page } from 'puppeteer'
import type { GiftOptions } from '../domain/gift-options.js'
import {
  isGiftBoxOf,
  messageAreaOf,
  SAVE_GIFT_OPTIONS,
  shownWarningsOf,
  wrapBoxOf,
} from '../pages/gift-options-selectors.js'
import { isSavingGiftOptions } from './checkout-rules.js'
import { ToolError } from '../tools/tool-error.js'
import { refuseOffGiftOptions } from './open-gift-options.js'

const SAVE_MS = 30_000

export interface GiftChoice {
  readonly message: string
  readonly wrap: boolean
}

async function clickBox(page: Page, selector: string): Promise<void> {
  refuseOffGiftOptions(page)
  await page.$eval(selector, box => {
    ;(box as HTMLElement).click()
  })
}

async function tickAsGift(page: Page, shown: GiftOptions): Promise<void> {
  if (!shown.isGift) await clickBox(page, isGiftBoxOf(shown.index))
}

async function chooseWrap(page: Page, shown: GiftOptions, wanted: boolean): Promise<void> {
  const isAsWanted = !shown.wrap.available || shown.wrap.chosen === wanted
  if (!isAsWanted) await clickBox(page, wrapBoxOf(shown.index))
}

async function writeMessage(page: Page, shown: GiftOptions, message: string): Promise<void> {
  refuseOffGiftOptions(page)
  await page.locator(messageAreaOf(shown.index)).fill(message)
}

async function refuseIfThePageObjects(page: Page, shown: GiftOptions): Promise<void> {
  const warnings = await page.$$eval(shownWarningsOf(shown.index), shownOnes => shownOnes.map(warning => warning.textContent))
  const said = warnings.join(' ').replace(/\s+/g, ' ').trim()
  if (said !== '') throw new ToolError('gift-message-refused', `Amazon's page refused the gift message: ${said}`)
}

export async function fillGiftOptions(page: Page, shown: GiftOptions, choice: GiftChoice): Promise<void> {
  await tickAsGift(page, shown)
  await writeMessage(page, shown, choice.message)
  await chooseWrap(page, shown, choice.wrap)
  await refuseIfThePageObjects(page, shown)
}

function isTheSave(response: HTTPResponse): boolean {
  return response.request().method() === 'POST' && isSavingGiftOptions(response.url())
}

export async function saveGiftOptions(page: Page): Promise<void> {
  refuseOffGiftOptions(page)
  const button = await page.$(SAVE_GIFT_OPTIONS)
  if (button === null) throw new ToolError('page-changed', 'The gift options page has no save button the server knows.')
  const saved = page.waitForResponse(isTheSave, { timeout: SAVE_MS })
  await button.click()
  await saved.catch(() => undefined)
}
