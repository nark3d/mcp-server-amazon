import type { HTTPResponse } from 'puppeteer'
import { readBasket } from '../basket/read-basket.js'
import type { Tab } from '../browser/tab.js'
import type { Asin } from '../domain/asin.js'
import type { DeliveryLine, SavedAddress } from '../domain/delivery.js'
import { addressChoiceOf } from '../pages/delivery-addresses-selectors.js'
import type { Site } from '../tools/site.js'
import { ToolError } from '../tools/tool-error.js'
import { gateOf } from './block-checkout.js'
import { isSavingADeliveryAddress } from './checkout-rules.js'
import { lineFor, savedAddressFor } from './match-delivery.js'
import { deliveryLinesOfTheBasket, deliveryLinesShown, reopenDeliveryAddresses } from './open-delivery-addresses.js'
import { itemIn } from './set-gift-options.js'

const SAVE_MS = 30_000

export interface DeliveryRequest {
  readonly asin: Asin
  readonly address: string
}

function isTheSave(response: HTTPResponse): boolean {
  return response.request().method() === 'POST' && isSavingADeliveryAddress(response.url())
}

async function choose(tab: Tab, line: DeliveryLine, wanted: SavedAddress): Promise<void> {
  if (line.address === wanted.text) return
  const saved = tab.page.waitForResponse(isTheSave, { timeout: SAVE_MS })
  await tab.page.select(addressChoiceOf(line.lineId), wanted.id)
  await saved.catch(() => undefined)
}

function notKept(asin: Asin, kept: DeliveryLine): ToolError {
  const held = kept.address ?? 'no address'
  return new ToolError('not-verified', `Amazon did not keep the delivery address for ${asin}. After saving, the checkout held: ${held}`)
}

async function keptLines(tab: Tab, site: Site): Promise<DeliveryLine[]> {
  if (!(await reopenDeliveryAddresses(tab, site))) throw new ToolError('not-verified', 'The checkout did not open again after the address was saved.')
  return deliveryLinesShown(tab)
}

async function setInCheckout(tab: Tab, site: Site, request: DeliveryRequest): Promise<string> {
  const basket = await readBasket(tab, site)
  const item = itemIn(basket, request.asin)
  const line = lineFor(await deliveryLinesOfTheBasket(tab, site, basket.items), item)
  const wanted = savedAddressFor(line, request.address)
  await choose(tab, line, wanted)
  const kept = lineFor(await keptLines(tab, site), item)
  if (kept.address !== wanted.text) throw notKept(request.asin, kept)
  return wanted.text
}

export function setDeliveryAddress(tab: Tab, site: Site, request: DeliveryRequest): Promise<string> {
  return gateOf(tab.page).during('delivery-addresses', () => setInCheckout(tab, site, request))
}
