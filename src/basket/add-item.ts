import type { Tab } from '../browser/tab.js'
import type { Asin } from '../domain/asin.js'
import { productLink } from '../domain/search-result.js'
import type { Site } from '../tools/site.js'
import { ToolError } from '../tools/tool-error.js'
import { putInBasket } from './put-in-basket.js'
import { quantityOf, readBasket } from './read-basket.js'

export interface Addition {
  readonly asin: Asin
  readonly asked: number
  readonly added: number
  readonly basketQuantity: number
}

export interface Wanted {
  readonly asin: Asin
  readonly quantity: number
}

function notVerified(held: number): ToolError {
  return new ToolError('not-verified', `Amazon did not add the item. The basket still holds ${String(held)} of it.`)
}

export async function addItem(tab: Tab, site: Site, wanted: Wanted): Promise<Addition> {
  const before = quantityOf(await readBasket(tab, site), wanted.asin)
  await tab.open(productLink(site.origin, wanted.asin))
  await putInBasket(tab, wanted.quantity)
  const after = quantityOf(await readBasket(tab, site), wanted.asin)
  if (after <= before) throw notVerified(after)
  return { asin: wanted.asin, asked: wanted.quantity, added: after - before, basketQuantity: after }
}
