import type { Tab } from '../browser/tab.js'
import type { GiftOptions } from '../domain/gift-options.js'
import { extractGiftOptions } from '../pages/gift-options-extract.js'
import { giftItems } from '../pages/gift-options-selectors.js'
import { logged } from '../pages/logged.js'
import type { Site } from '../tools/site.js'
import { refuseOffGiftOptions } from './open-gift-options.js'

const GIFT_ITEMS_READY = giftItems.selectors.join(', ')

export async function giftOptionsShown(tab: Tab, site: Site): Promise<GiftOptions[]> {
  refuseOffGiftOptions(tab.page)
  await tab.settle(GIFT_ITEMS_READY)
  return logged(extractGiftOptions(await tab.page.content(), site.marketplace.currency))
}

export async function reopenedGiftOptions(tab: Tab, site: Site, url: string): Promise<GiftOptions[]> {
  await tab.open(url)
  return giftOptionsShown(tab, site)
}
