import type { Tab } from '../browser/tab.js'
import type { BasketItem } from '../domain/basket.js'
import type { DeliveryLine } from '../domain/delivery.js'
import { extractDeliveryLines } from '../pages/delivery-addresses-extract.js'
import { deliveryLines } from '../pages/delivery-addresses-selectors.js'
import { logged } from '../pages/logged.js'
import type { Site } from '../tools/site.js'
import { ToolError } from '../tools/tool-error.js'
import { deliveryAddressesUrl, isDeliveryAddressesPage, purchaseIn } from './checkout-rules.js'
import { hasLineFor } from './match-delivery.js'
import { enterCheckoutAfresh } from './open-gift-options.js'

const LINES_READY = deliveryLines.selectors.join(', ')

function stopped(why: string): ToolError {
  return new ToolError('checkout-stop', `The server stopped in checkout because it could not reach the delivery addresses. ${why}`)
}

function isOn(tab: Tab, purchase: string): boolean {
  return isDeliveryAddressesPage(tab.page.url()) && purchaseIn(tab.page.url()) === purchase
}

export async function reopenDeliveryAddresses(tab: Tab, site: Site): Promise<boolean> {
  const { purchase } = site.checkout
  if (purchase === undefined) return false
  await tab.open(deliveryAddressesUrl(site.origin, purchase))
  return isOn(tab, purchase)
}

export async function deliveryLinesShown(tab: Tab): Promise<DeliveryLine[]> {
  if (!isDeliveryAddressesPage(tab.page.url())) throw stopped('The browser is not on the delivery addresses page.')
  await tab.settle(LINES_READY)
  return logged(extractDeliveryLines(await tab.page.content()))
}

async function shownInTheKeptCheckout(tab: Tab, site: Site): Promise<DeliveryLine[]> {
  return (await reopenDeliveryAddresses(tab, site)) ? deliveryLinesShown(tab) : []
}

function holdsTheBasket(shown: readonly DeliveryLine[], items: readonly BasketItem[]): boolean {
  return shown.length === items.length && items.every(item => hasLineFor(shown, item))
}

async function shownInAFreshCheckout(tab: Tab, site: Site): Promise<DeliveryLine[]> {
  await enterCheckoutAfresh(tab, site)
  if (!(await reopenDeliveryAddresses(tab, site))) throw stopped('Amazon did not open the page that sends items to more than one address.')
  return deliveryLinesShown(tab)
}

export async function deliveryLinesOfTheBasket(tab: Tab, site: Site, items: readonly BasketItem[]): Promise<DeliveryLine[]> {
  const shown = await shownInTheKeptCheckout(tab, site)
  return holdsTheBasket(shown, items) ? shown : shownInAFreshCheckout(tab, site)
}
