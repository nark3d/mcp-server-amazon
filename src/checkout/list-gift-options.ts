import { readBasket } from '../basket/read-basket.js'
import type { Tab } from '../browser/tab.js'
import type { Asin } from '../domain/asin.js'
import type { BasketItem } from '../domain/basket.js'
import type { GiftOptions } from '../domain/gift-options.js'
import type { Site } from '../tools/site.js'
import { gateOf } from './block-checkout.js'
import { giftOptionsFor } from './match-gift-item.js'
import { openGiftOptions } from './open-gift-options.js'
import { giftOptionsShown } from './read-gift-options.js'

export interface ItemGiftOptions extends Omit<GiftOptions, 'index'> {
  readonly asin: Asin
}

function forItem(shown: readonly GiftOptions[], item: BasketItem): ItemGiftOptions {
  const { title, variant, isGift, message, wrap } = giftOptionsFor(shown, item)
  return { asin: item.asin, title, variant, isGift, message, wrap }
}

async function listInCheckout(tab: Tab, site: Site): Promise<ItemGiftOptions[]> {
  const basket = await readBasket(tab, site)
  if (basket.isEmpty) return []
  await openGiftOptions(tab, site.origin)
  const shown = await giftOptionsShown(tab, site)
  return basket.items.map(item => forItem(shown, item))
}

export function listGiftOptions(tab: Tab, site: Site): Promise<ItemGiftOptions[]> {
  return gateOf(tab.page).during('gift-options', () => listInCheckout(tab, site))
}
