import { readBasket } from '../basket/read-basket.js'
import type { Tab } from '../browser/tab.js'
import type { Asin } from '../domain/asin.js'
import type { DeliveryLine } from '../domain/delivery.js'
import type { Site } from '../tools/site.js'
import { gateOf } from './block-checkout.js'
import { lineFor } from './match-delivery.js'
import { deliveryLinesOfTheBasket } from './open-delivery-addresses.js'
import { checkoutLink } from './open-gift-options.js'

export interface ItemDelivery {
  readonly asin: Asin
  readonly title: string | null
  readonly address: string | null
}

export interface CheckoutDeliveries {
  readonly items: ItemDelivery[]
  readonly savedAddresses: string[]
  readonly checkout: string | null
}

function savedIn(lines: readonly DeliveryLine[]): string[] {
  return (lines.at(0)?.saved ?? []).map(address => address.text)
}

async function listInCheckout(tab: Tab, site: Site): Promise<CheckoutDeliveries> {
  const basket = await readBasket(tab, site)
  if (basket.isEmpty) return { items: [], savedAddresses: [], checkout: null }
  const lines = await deliveryLinesOfTheBasket(tab, site, basket.items)
  const items = basket.items.map(item => ({ asin: item.asin, title: item.title, address: lineFor(lines, item).address }))
  return { items, savedAddresses: savedIn(lines), checkout: checkoutLink(site) }
}

export function listDeliveryAddresses(tab: Tab, site: Site): Promise<CheckoutDeliveries> {
  return gateOf(tab.page).during('delivery-addresses', () => listInCheckout(tab, site))
}
