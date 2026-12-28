import { newPurchase, type Purchase } from './gift-state.js'

export interface BasketLine {
  readonly asin: string
  readonly title: string
  readonly price: string
  readonly quantity: number
  readonly isSubscription: boolean
}

export type ProductKind =
  | 'available'
  | 'unavailable'
  | 'no-title'
  | 'subscribe-and-save'
  | 'protection-plan'
  | 'hidden-protection-plans'
  | 'alternative-button'
  | 'unknown-button'
  | 'places-order'
  | 'redirects-to-payment'
  | 'missing'

export type CheckoutLanding = 'gift-options' | 'payment' | 'unknown'

export interface SavedGiftOptions {
  readonly asin: string
  readonly isGift: boolean
  readonly message: string
  readonly wrap: boolean
}

export type AddOutcome = 'adds' | 'confirms-without-adding' | 'adds-but-never-answers'

export interface FakeProduct {
  readonly asin: string
  readonly title: string
  readonly price: string
  readonly kind: ProductKind
}

export const COVER_ASIN = 'B0COVER001'
export const KINDS_WITH_COVER: readonly ProductKind[] = ['protection-plan', 'hidden-protection-plans']
export const UNREADABLE_PRICE = 'See price in basket'

const NO_LIMIT = 999

export function line(asin: string, quantity = 1): BasketLine {
  return { asin, title: `Test product ${asin}`, price: '£9.99', quantity, isSubscription: false }
}

export class Shop {
  basket: BasketLine[] = []
  saved: BasketLine[] = []
  addClicks = 0
  usualKind: ProductKind = 'available'
  coverDeclines = 0
  giftClicks = 0
  ignoresGiftTick = false
  readonly gifts = new Set<string>()
  readonly withoutGiftBox = new Set<string>()
  readonly purchases: Purchase[] = []
  readonly withoutWrap = new Set<string>()
  keepsGiftOptions = true
  keepsDeliveryAddresses = true
  addressBook: string[] = ['Test Person, 1 Test Street, Testtown, TE1 1ST']
  objectsToGiftMessages = false
  checkoutLanding: CheckoutLanding = 'gift-options'
  readonly products = new Map<string, FakeProduct>()
  readonly addOutcomes = new Map<string, AddOutcome>()
  readonly limits = new Map<string, number>()

  productFor(asin: string): FakeProduct {
    return this.products.get(asin) ?? { asin, title: `Test product ${asin}`, price: '£9.99', kind: this.usualKind }
  }

  stock(asin: string, changes: Partial<FakeProduct>): void {
    this.products.set(asin, { ...this.productFor(asin), ...changes })
  }

  addOutcomeFor(asin: string): AddOutcome {
    return this.addOutcomes.get(asin) ?? 'adds'
  }

  quantityOf(asin: string): number {
    return this.basket.filter(held => held.asin === asin).reduce((total, held) => total + held.quantity, 0)
  }

  put(asin: string, quantity: number, isSubscription = false): void {
    const allowed = Math.min(this.quantityOf(asin) + quantity, this.limits.get(asin) ?? NO_LIMIT)
    const { title, price } = this.productFor(asin)
    this.remove(asin)
    this.basket.push({ asin, title, price, quantity: allowed, isSubscription })
  }

  markGift(asin: string, isGift: boolean): void {
    this.giftClicks += 1
    if (this.ignoresGiftTick) return
    if (isGift) this.gifts.add(asin)
    else this.gifts.delete(asin)
  }

  get giftMessages(): ReadonlyMap<string, string> {
    return this.purchases.at(-1)?.messages ?? new Map<string, string>()
  }

  get wraps(): ReadonlySet<string> {
    return this.purchases.at(-1)?.wraps ?? new Set<string>()
  }

  deliveryOf(asin: string): string {
    return this.purchases.at(-1)?.deliveries.get(asin) ?? this.homeAddress
  }

  get homeAddress(): string {
    return this.addressBook.at(0) ?? ''
  }

  startPurchase(): Purchase {
    const purchase = newPurchase(this.purchases.length + 1, this.basket)
    this.purchases.push(purchase)
    return purchase
  }

  remove(asin: string): void {
    this.basket = this.basket.filter(held => held.asin !== asin)
  }

  snapshot(): string {
    return JSON.stringify({ basket: this.basket, saved: this.saved })
  }
}
