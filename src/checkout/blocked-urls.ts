export type CheckoutAccess = 'none' | 'gift-options'

const EVERY_CHECKOUT_PAGE = ['*/gp/buy/*', '*/checkout/*']

const PAYMENT_AND_ORDER = [
  '*/gp/buy/spc/*',
  '*/gp/buy/payselect/*',
  '*/gp/buy/thankyou/*',
  '*/checkout/p/*/spc*',
  '*/checkout/p/*/pay*',
  '*/checkout/entry/buynow*',
  '*/checkout/turbo*',
  '*place-order*',
  '*placeYourOrder*',
  '*static-submit*',
]

const PATTERNS: Readonly<Record<CheckoutAccess, readonly string[]>> = {
  none: EVERY_CHECKOUT_PAGE,
  'gift-options': PAYMENT_AND_ORDER,
}

export function blockedUrlPatterns(access: CheckoutAccess): readonly string[] {
  return PATTERNS[access]
}

function asRegExp(pattern: string): RegExp {
  const literal = pattern.split('*').map(part => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
  return new RegExp(`^${literal.join('.*')}$`)
}

export function isBlocked(url: string, access: CheckoutAccess): boolean {
  return blockedUrlPatterns(access).some(pattern => asRegExp(pattern).test(url))
}
