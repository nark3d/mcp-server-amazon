import { basketPage } from './basket-page.js'
import { checkoutRoutes } from './checkout-routes.js'
import type { Faults } from './faults.js'
import { done, parameter, send, sendJson, type Handler, type Routes } from './http.js'
import { noSuchProductPage, productPage } from './product-page.js'
import { COVER_ASIN, KINDS_WITH_COVER, type AddOutcome, type Shop } from './shop.js'

const ASIN_IN_PATH = /^\/dp\/([^/]+)/

function asinIn(url: URL): string {
  return ASIN_IN_PATH.exec(url.pathname)?.[1] ?? ''
}

function product(shop: Shop): Handler {
  return visit => {
    const found = shop.productFor(asinIn(visit.url))
    const answer = found.kind === 'missing' ? send(noSuchProductPage, 404) : send(productPage(found))
    answer(visit)
  }
}

function waitsForTheCoverAnswer(shop: Shop, asin: string): boolean {
  return shop.productFor(asin).kind === 'hidden-protection-plans'
}

function reallyAdds(shop: Shop, asin: string, outcome: AddOutcome): boolean {
  return outcome !== 'confirms-without-adding' && !waitsForTheCoverAnswer(shop, asin)
}

function declineCover(shop: Shop): (asin: string) => void {
  return asin => {
    shop.coverDeclines += 1
    if (waitsForTheCoverAnswer(shop, asin)) shop.put(asin, 1)
  }
}

function addToBasket(shop: Shop): Handler {
  return ({ url, response }) => {
    const asin = parameter(url, 'asin')
    const outcome = shop.addOutcomeFor(asin)
    shop.addClicks += 1
    if (reallyAdds(shop, asin, outcome)) shop.put(asin, Number(parameter(url, 'quantity')), parameter(url, 'subscription') === 'true')
    if (outcome === 'adds-but-never-answers') return
    sendJson(response, { isConfirmed: true, offersCover: KINDS_WITH_COVER.includes(shop.productFor(asin).kind) })
  }
}

function afterwards(change: (asin: string) => void): Handler {
  return visit => {
    change(parameter(visit.url, 'asin'))
    done(visit)
  }
}

function giftTick(shop: Shop): Handler {
  return visit => {
    shop.markGift(parameter(visit.url, 'asin'), parameter(visit.url, 'gift') === 'true')
    done(visit)
  }
}

function clickRoutes(shop: Shop): Routes {
  return {
    '/fake-add-to-basket': addToBasket(shop),
    '/fake-delete': afterwards(asin => {
      shop.remove(asin)
    }),
    '/fake-gift': giftTick(shop),
    '/fake-decline-cover': afterwards(declineCover(shop)),
    '/fake-add-cover': afterwards(() => {
      shop.put(COVER_ASIN, 1)
    }),
  }
}

export function shopRoutes(shop: Shop, faults: Faults, onlyAccount: (handler: Handler) => Handler): Routes {
  return {
    '/gp/cart/view.html': onlyAccount(visit => {
      send(basketPage(shop, faults.basketShowsItemsAfterMs))(visit)
    }),
    '/dp': product(shop),
    ...checkoutRoutes(shop, onlyAccount),
    ...clickRoutes(shop),
  }
}
