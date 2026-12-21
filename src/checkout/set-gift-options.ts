import { readBasket } from '../basket/read-basket.js'
import type { Tab } from '../browser/tab.js'
import type { Asin } from '../domain/asin.js'
import type { Basket, BasketItem } from '../domain/basket.js'
import type { GiftOptions } from '../domain/gift-options.js'
import type { Site } from '../tools/site.js'
import { ToolError } from '../tools/tool-error.js'
import { gateOf } from './block-checkout.js'
import { whereItStopped } from './checkout-rules.js'
import { fillGiftOptions, saveGiftOptions, type GiftChoice } from './fill-gift-options.js'
import { giftOptionsFor } from './match-gift-item.js'
import { reopenGiftOptions } from './open-gift-options.js'
import { giftOptionsOfTheBasket, giftOptionsShown } from './read-gift-options.js'

export interface GiftRequest extends GiftChoice {
  readonly asin: Asin
}

function plain(text: string | null): string {
  return (text ?? '').replace(/\s+/g, ' ').trim()
}

function wrapIsAsAsked(saved: GiftOptions, wanted: boolean): boolean {
  return !saved.wrap.available || saved.wrap.chosen === wanted
}

function isKept(saved: GiftOptions, request: GiftRequest): boolean {
  const checks = [saved.isGift, plain(saved.message) === plain(request.message), wrapIsAsAsked(saved, request.wrap)]
  return checks.every(Boolean)
}

function whatWasSeen(saved: GiftOptions, refused: readonly string[]): string {
  const held = saved.message === null ? 'no message' : `the message "${saved.message}"`
  return `After saving, the checkout held ${held}. Checkout addresses refused on the way: ${whereItStopped(refused)}.`
}

function refuseIfNotKept(saved: GiftOptions, request: GiftRequest, refused: readonly string[]): void {
  if (isKept(saved, request)) return
  throw new ToolError('not-verified', `Amazon did not keep the gift options for ${request.asin}. ${whatWasSeen(saved, refused)}`)
}

export function itemIn(basket: Basket, asin: Asin): BasketItem {
  const item = basket.items.find(held => held.asin === asin)
  if (item === undefined) throw new ToolError('not-in-basket', `${asin} is not in the basket.`)
  return item
}

async function setInCheckout(tab: Tab, site: Site, request: GiftRequest): Promise<GiftOptions> {
  const basket = await readBasket(tab, site)
  const item = itemIn(basket, request.asin)
  await fillGiftOptions(tab.page, giftOptionsFor(await giftOptionsOfTheBasket(tab, site, basket.items), item), request)
  await saveGiftOptions(tab.page)
  await reopenGiftOptions(tab, site)
  const saved = giftOptionsFor(await giftOptionsShown(tab, site), item)
  refuseIfNotKept(saved, request, gateOf(tab.page).refused)
  return saved
}

export function setGiftOptions(tab: Tab, site: Site, request: GiftRequest): Promise<GiftOptions> {
  return gateOf(tab.page).during('gift-options', () => setInCheckout(tab, site, request))
}
