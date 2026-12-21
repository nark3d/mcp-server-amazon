import type { Tab } from '../browser/tab.js'
import type { BasketItem } from '../domain/basket.js'
import type { GiftOptions } from '../domain/gift-options.js'
import { extractGiftOptions } from '../pages/gift-options-extract.js'
import { giftItems } from '../pages/gift-options-selectors.js'
import { logged } from '../pages/logged.js'
import type { Site } from '../tools/site.js'
import { hasGiftOptionsFor } from './match-gift-item.js'
import { enterCheckoutAfresh, openGiftOptions, refuseOffGiftOptions } from './open-gift-options.js'

const GIFT_ITEMS_READY = giftItems.selectors.join(', ')

export async function giftOptionsShown(tab: Tab, site: Site): Promise<GiftOptions[]> {
  refuseOffGiftOptions(tab.page)
  await tab.settle(GIFT_ITEMS_READY)
  return logged(extractGiftOptions(await tab.page.content(), site.marketplace.currency))
}

function holdsTheBasket(shown: readonly GiftOptions[], items: readonly BasketItem[]): boolean {
  return shown.length === items.length && items.every(item => hasGiftOptionsFor(shown, item))
}

export async function giftOptionsOfTheBasket(tab: Tab, site: Site, items: readonly BasketItem[]): Promise<GiftOptions[]> {
  await openGiftOptions(tab, site)
  const shown = await giftOptionsShown(tab, site)
  if (holdsTheBasket(shown, items)) return shown
  await enterCheckoutAfresh(tab, site)
  return giftOptionsShown(tab, site)
}
