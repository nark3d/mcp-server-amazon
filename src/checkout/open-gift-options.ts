import type { Page } from 'puppeteer'
import type { Tab } from '../browser/tab.js'
import { ToolError } from '../tools/tool-error.js'
import { gateOf } from './block-checkout.js'
import { checkoutEntryUrl, giftOptionsUrl, isGiftOptionsPage, purchaseIn, whereItStopped } from './checkout-rules.js'

function stopped(why: string): ToolError {
  return new ToolError('checkout-stop', `The server stopped in checkout because it could not reach gift options. ${why}`)
}

function purchaseSeenBy(page: Page, refused: readonly string[]): string {
  const seen = [page.url(), ...refused].map(purchaseIn).find(purchase => purchase !== undefined)
  if (seen === undefined) throw stopped(`Amazon sent the browser to ${whereItStopped(refused)}, which is not an allowed page.`)
  return seen
}

export function refuseOffGiftOptions(page: Page): void {
  if (!isGiftOptionsPage(page.url())) throw stopped('The browser is not on the gift options page.')
}

export async function openGiftOptions(tab: Tab, origin: string): Promise<void> {
  const { refused } = gateOf(tab.page)
  const refusedBefore = refused.length
  await tab.page.goto('about:blank')
  await tab.follow(checkoutEntryUrl(origin))
  const url = giftOptionsUrl(origin, purchaseSeenBy(tab.page, refused.slice(refusedBefore)))
  if (!isGiftOptionsPage(tab.page.url())) await tab.open(url)
  refuseOffGiftOptions(tab.page)
}
