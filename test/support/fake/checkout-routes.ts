import { giftOptionsPage, orderReviewPage } from './checkout-page.js'
import { forgetOnEntry } from './gift-state.js'
import { done, parameter, send, type Handler, type Routes } from './http.js'
import type { CheckoutLanding, SavedGiftOptions, Shop } from './shop.js'

export const PURCHASE_BASE = '/checkout/p/p-000-0000000-0000001'

const LANDINGS: Readonly<Record<CheckoutLanding, string>> = {
  'gift-options': `${PURCHASE_BASE}/gift?pipelineType=Chewbacca&referrer=gift`,
  payment: `${PURCHASE_BASE}/spc`,
  unknown: '/gp/buy/somewhere/new.html',
}

function enterCheckout(shop: Shop): Handler {
  return ({ response }) => {
    forgetOnEntry(shop)
    response.writeHead(302, { location: LANDINGS[shop.checkoutLanding] }).end()
  }
}

function saveGiftOptions(shop: Shop): Handler {
  return visit => {
    const saved = JSON.parse(parameter(visit.url, 'saved')) as SavedGiftOptions[]
    shop.saveGiftOptions(saved)
    done(visit)
  }
}

export function checkoutRoutes(shop: Shop, onlyAccount: (handler: Handler) => Handler): Routes {
  return {
    '/checkout/entry/cart': onlyAccount(enterCheckout(shop)),
    '/checkout/p/gift': onlyAccount(visit => {
      send(giftOptionsPage(shop, PURCHASE_BASE))(visit)
    }),
    '/checkout/p/gift-options': onlyAccount(saveGiftOptions(shop)),
    '/checkout/p/spc': send(orderReviewPage),
    '/fake-tracking-ping': done,
  }
}
