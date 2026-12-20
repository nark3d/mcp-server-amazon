import type { Tab } from '../browser/tab.js'
import type { BasketItem } from '../domain/basket.js'
import type { Site } from '../tools/site.js'
import { readBasket } from './read-basket.js'
import { removeItem } from './remove-item.js'

export async function clearBasket(tab: Tab, site: Site): Promise<readonly BasketItem[]> {
  const { items } = await readBasket(tab, site)
  for (const asin of new Set(items.map(item => item.asin))) await removeItem(tab, site, asin)
  return items
}
