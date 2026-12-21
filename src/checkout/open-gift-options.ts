import type { Page } from 'puppeteer'
import type { Tab } from '../browser/tab.js'
import type { Site } from '../tools/site.js'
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

function isOn(page: Page, purchase: string): boolean {
  return isGiftOptionsPage(page.url()) && purchaseIn(page.url()) === purchase
}

async function reopened(tab: Tab, site: Site): Promise<boolean> {
  const { purchase } = site.checkout
  if (purchase === undefined) return false
  await tab.open(giftOptionsUrl(site.origin, purchase))
  return isOn(tab.page, purchase)
}

export async function enterCheckoutAfresh(tab: Tab, site: Site): Promise<void> {
  const { refused } = gateOf(tab.page)
  const refusedBefore = refused.length
  await tab.page.goto('about:blank')
  await tab.follow(checkoutEntryUrl(site.origin))
  const purchase = purchaseSeenBy(tab.page, refused.slice(refusedBefore))
  if (!isGiftOptionsPage(tab.page.url())) await tab.open(giftOptionsUrl(site.origin, purchase))
  refuseOffGiftOptions(tab.page)
  site.checkout.purchase = purchase
}

export async function openGiftOptions(tab: Tab, site: Site): Promise<void> {
  if (!(await reopened(tab, site))) await enterCheckoutAfresh(tab, site)
}

export async function reopenGiftOptions(tab: Tab, site: Site): Promise<void> {
  if (!(await reopened(tab, site))) throw stopped('The checkout the gift options were saved in did not open again.')
}

export function checkoutLink(site: Site): string | null {
  const { purchase } = site.checkout
  return purchase === undefined ? null : giftOptionsUrl(site.origin, purchase)
}
