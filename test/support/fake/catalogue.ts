import type { Handler, Routes, Visit } from './http.js'
import { parameter, send } from './http.js'
import { ordersPage, type FakeOrder } from './orders-page.js'
import { DEFAULT_RESULTS, searchPage, type FakeResult } from './search-page.js'

export class Catalogue {
  orders: FakeOrder[] = []
  readonly searches = new Map<string, readonly FakeResult[]>()

  private search(visit: Visit): void {
    const term = parameter(visit.url, 'k')
    send(searchPage(term, this.searches.get(term) ?? DEFAULT_RESULTS))(visit)
  }

  routes(onlyAccount: (handler: Handler) => Handler): Routes {
    const showOrders: Handler = visit => {
      send(ordersPage(this.orders))(visit)
    }
    const search: Handler = visit => {
      this.search(visit)
    }
    return { '/s': search, '/gp/css/order-history': onlyAccount(showOrders) }
  }
}
