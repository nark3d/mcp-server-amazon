import type { BasketLine, SavedGiftOptions, Shop } from './shop.js'

export interface Purchase {
  readonly id: string
  readonly lines: readonly BasketLine[]
  readonly messages: Map<string, string>
  readonly wraps: Set<string>
  readonly deliveries: Map<string, string>
  hasLapsed: boolean
}

export function newPurchase(count: number, lines: readonly BasketLine[]): Purchase {
  const id = `p-000-0000000-${String(count).padStart(7, '0')}`
  return { id, lines: [...lines], messages: new Map(), wraps: new Set(), deliveries: new Map(), hasLapsed: false }
}

function setMembership(set: Set<string>, asin: string, isIn: boolean): void {
  if (isIn) set.add(asin)
  else set.delete(asin)
}

function keep(shop: Shop, purchase: Purchase, { asin, isGift, message, wrap }: SavedGiftOptions): void {
  setMembership(shop.gifts, asin, isGift)
  setMembership(purchase.wraps, asin, isGift && wrap)
  if (isGift) purchase.messages.set(asin, message)
  else purchase.messages.delete(asin)
}

export function keepGiftOptions(shop: Shop, purchase: Purchase, saved: readonly SavedGiftOptions[]): void {
  if (!shop.keepsGiftOptions) return
  for (const options of saved) keep(shop, purchase, options)
}
