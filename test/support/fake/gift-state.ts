import type { SavedGiftOptions, Shop } from './shop.js'

function setMembership(set: Set<string>, asin: string, isIn: boolean): void {
  if (isIn) set.add(asin)
  else set.delete(asin)
}

function keep(shop: Shop, { asin, isGift, message, wrap }: SavedGiftOptions): void {
  setMembership(shop.gifts, asin, isGift)
  setMembership(shop.wraps, asin, isGift && wrap)
  if (isGift) shop.giftMessages.set(asin, message)
  else shop.giftMessages.delete(asin)
}

export function forgetOnEntry(shop: Shop): void {
  if (!shop.forgetsGiftMessagesOnEntry) return
  shop.giftMessages.clear()
  shop.wraps.clear()
}

export function keepGiftOptions(shop: Shop, saved: readonly SavedGiftOptions[]): void {
  if (!shop.keepsGiftOptions) return
  for (const options of saved) keep(shop, options)
}
