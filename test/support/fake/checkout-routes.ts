import type { ServerResponse } from 'node:http'
import { giftOptionsPage, orderReviewPage } from './checkout-page.js'
import { deliveryAddressesPage } from './delivery-page.js'
import { keepGiftOptions, type Purchase } from './gift-state.js'
import { done, parameter, send, type Handler, type Routes, type Visit } from './http.js'
import type { CheckoutLanding, SavedGiftOptions, Shop } from './shop.js'

const PURCHASE_IN = /^\/checkout\/p\/([^/]+)\//
const BASKET = '/gp/cart/view.html'

type InPurchase = (purchase: Purchase, visit: Visit) => void

function landings(id: string): Readonly<Record<CheckoutLanding, string>> {
  return {
    'gift-options': `/checkout/p/${id}/gift?pipelineType=Chewbacca&referrer=gift`,
    payment: `/checkout/p/${id}/spc`,
    unknown: '/gp/buy/somewhere/new.html',
  }
}

function redirect(response: ServerResponse, location: string): void {
  response.writeHead(302, { location }).end()
}

function enterCheckout(shop: Shop): Handler {
  return ({ response }) => {
    redirect(response, landings(shop.startPurchase().id)[shop.checkoutLanding])
  }
}

function livePurchase(shop: Shop, url: URL): Purchase | undefined {
  const id = PURCHASE_IN.exec(url.pathname)?.[1]
  return shop.purchases.find(purchase => purchase.id === id && !purchase.hasLapsed)
}

function inPurchase(shop: Shop, handler: InPurchase): Handler {
  return visit => {
    const purchase = livePurchase(shop, visit.url)
    if (purchase === undefined) redirect(visit.response, BASKET)
    else handler(purchase, visit)
  }
}

function saveGiftOptions(shop: Shop): InPurchase {
  return (purchase, visit) => {
    const saved = JSON.parse(parameter(visit.url, 'saved')) as SavedGiftOptions[]
    keepGiftOptions(shop, purchase, saved)
    done(visit)
  }
}

function showGiftOptions(shop: Shop): InPurchase {
  return (purchase, visit) => {
    send(giftOptionsPage(shop, purchase))(visit)
  }
}

function saveDeliveryAddress(shop: Shop): InPurchase {
  return (purchase, visit) => {
    const address = shop.addressBook.at(Number(parameter(visit.url, 'destination')))
    if (shop.keepsDeliveryAddresses && address !== undefined) purchase.deliveries.set(parameter(visit.url, 'asin'), address)
    done(visit)
  }
}

function showDeliveryAddresses(shop: Shop): InPurchase {
  return (purchase, visit) => {
    send(deliveryAddressesPage(shop, purchase))(visit)
  }
}

export function checkoutRoutes(shop: Shop, onlyAccount: (handler: Handler) => Handler): Routes {
  return {
    '/checkout/entry/cart': onlyAccount(enterCheckout(shop)),
    '/checkout/p/gift': onlyAccount(inPurchase(shop, showGiftOptions(shop))),
    '/checkout/p/gift-options': onlyAccount(inPurchase(shop, saveGiftOptions(shop))),
    '/checkout/p/itemselect': onlyAccount(inPurchase(shop, showDeliveryAddresses(shop))),
    '/checkout/p/set/ship-to-multi': onlyAccount(inPurchase(shop, saveDeliveryAddress(shop))),
    '/checkout/p/spc': send(orderReviewPage),
    '/fake-tracking-ping': done,
  }
}
