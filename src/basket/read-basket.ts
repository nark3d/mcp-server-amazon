import type { Tab } from '../browser/tab.js'
import type { Asin } from '../domain/asin.js'
import type { Basket } from '../domain/basket.js'
import { extractBasket } from '../pages/basket-extract.js'
import { basketRows, EMPTY_BASKET_MARKERS } from '../pages/basket-selectors.js'
import { logged } from '../pages/logged.js'
import type { Site } from '../tools/site.js'

const BASKET_READY = [...basketRows.selectors, EMPTY_BASKET_MARKERS].join(', ')

export function basketUrl(origin: string): string {
  return `${origin}/gp/cart/view.html`
}

export async function readBasket(tab: Tab, site: Site): Promise<Basket> {
  const html = await tab.read(basketUrl(site.origin), BASKET_READY)
  return logged(extractBasket(html, { currency: site.marketplace.currency, today: new Date() }))
}

export function quantityOf(basket: Basket, asin: Asin): number {
  return basket.items.filter(item => item.asin === asin).reduce((total, item) => total + (item.quantity ?? 1), 0)
}
