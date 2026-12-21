export type CheckoutAccess = 'none' | 'gift-options' | 'delivery-addresses'

export const CHECKOUT_AREA = ['*/gp/buy/*', '*/checkout/*'] as const

const PURCHASE = /^\/checkout\/p\/(p-[\d-]+)\//
const GIFT_OPTIONS_PAGE = /^\/checkout\/p\/p-[\d-]+\/gift$/
const SAVING_GIFT_OPTIONS = /^\/checkout\/p\/p-[\d-]+\/gift-options$/
const DELIVERY_ADDRESSES_PAGE = /^\/checkout\/p\/p-[\d-]+\/itemselect$/
const SAVING_A_DELIVERY_ADDRESS = /^\/checkout\/p\/p-[\d-]+\/set\/ship-to-multi$/
const SIGN_IN_AREA = '/ap/'
const WAY_IN_FROM_THE_BASKET = /^\/checkout\/entry\/cart$/

const OPEN_TO: Readonly<Record<CheckoutAccess, readonly RegExp[]>> = {
  none: [],
  'gift-options': [WAY_IN_FROM_THE_BASKET, GIFT_OPTIONS_PAGE, SAVING_GIFT_OPTIONS],
  'delivery-addresses': [WAY_IN_FROM_THE_BASKET, GIFT_OPTIONS_PAGE, DELIVERY_ADDRESSES_PAGE, SAVING_A_DELIVERY_ADDRESS],
}

function pathOf(url: string): string {
  return URL.canParse(url) ? new URL(url).pathname : ''
}

export function mayPass(url: string, access: CheckoutAccess): boolean {
  const path = pathOf(url)
  return OPEN_TO[access].some(allowed => allowed.test(path))
}

export function isGiftOptionsPage(url: string): boolean {
  return GIFT_OPTIONS_PAGE.test(pathOf(url))
}

export function purchaseIn(url: string): string | undefined {
  return PURCHASE.exec(pathOf(url))?.[1]
}

export function isStillWith(url: string, purchase: string): boolean {
  return purchaseIn(url) === purchase || pathOf(url).startsWith(SIGN_IN_AREA)
}

export function giftOptionsUrl(origin: string, purchase: string): string {
  return `${origin}/checkout/p/${purchase}/gift?pipelineType=Chewbacca&referrer=gift`
}

export function checkoutEntryUrl(origin: string): string {
  return `${origin}/checkout/entry/cart?proceedToCheckout=1`
}

function withoutThePurchase(url: string): string {
  return pathOf(url).replace(/\/p-[\d-]+\//, '/…/')
}

export function whereItStopped(refused: readonly string[]): string {
  const paths = [...new Set(refused.map(withoutThePurchase))]
  return paths.length === 0 ? 'nowhere it recognised' : paths.join(', ')
}

export function isSavingGiftOptions(url: string): boolean {
  return SAVING_GIFT_OPTIONS.test(pathOf(url))
}

export function isDeliveryAddressesPage(url: string): boolean {
  return DELIVERY_ADDRESSES_PAGE.test(pathOf(url))
}

export function isSavingADeliveryAddress(url: string): boolean {
  return SAVING_A_DELIVERY_ADDRESS.test(pathOf(url))
}

export function deliveryAddressesUrl(origin: string, purchase: string): string {
  return `${origin}/checkout/p/${purchase}/itemselect?pipelineType=Chewbacca&useCase=multiAddress`
}
