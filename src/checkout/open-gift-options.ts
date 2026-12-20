import type { Page } from 'puppeteer'
import type { Tab } from '../browser/tab.js'
import { ToolError } from '../tools/tool-error.js'
import { gateOf } from './block-checkout.js'
import { giftOptionsUrl, isGiftOptionsPage, purchaseIn } from './checkout-rules.js'

const PROCEED_TO_CHECKOUT = 'input[name="proceedToRetailCheckout"]'
const NAVIGATION_MS = 30_000

function stopped(where: string): ToolError {
  return new ToolError('checkout-stop', `The server stopped in checkout because it could not reach gift options. ${where}`)
}

async function proceedFromTheBasket(page: Page): Promise<void> {
  const button = await page.$(PROCEED_TO_CHECKOUT)
  if (button === null) throw stopped('The basket page has no proceed to checkout button the server knows.')
  const moved = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: NAVIGATION_MS })
  await button.click()
  await moved.catch(() => undefined)
}

function purchaseSeenBy(page: Page): string {
  const seen = [page.url(), ...gateOf(page).refused].map(purchaseIn).find(purchase => purchase !== undefined)
  if (seen === undefined) throw stopped('Amazon sent the browser somewhere that is not on the list of allowed pages.')
  return seen
}

export function refuseOffGiftOptions(page: Page): void {
  if (!isGiftOptionsPage(page.url())) throw stopped('The browser is not on the gift options page.')
}

export async function openGiftOptions(tab: Tab, origin: string): Promise<string> {
  await proceedFromTheBasket(tab.page)
  const url = giftOptionsUrl(origin, purchaseSeenBy(tab.page))
  if (!isGiftOptionsPage(tab.page.url())) await tab.open(url)
  refuseOffGiftOptions(tab.page)
  return url
}
