import { parseAsin, type Asin } from '../domain/asin.js'
import type { Currency } from '../domain/money.js'
import type { Order, OrderItem } from '../domain/order.js'
import { parsePage, type Elements } from './html-scope.js'
import { extractDelivery } from './order-delivery-extract.js'
import {
  ASIN_IN_LINK,
  ORDER_NUMBER_PATTERN,
  orderCards,
  orderDate,
  orderItemLink,
  orderItems,
  orderItemTitle,
  orderNumber,
  ORDERS_CONTAINER,
  orderStatus,
  orderTotal,
} from './orders-selectors.js'
import { pageChanged } from './page-changed.js'
import { PageReader, type Extracted } from './page-reader.js'
import { readPrice } from './read-price.js'

export interface OrdersOptions {
  /** Off unless the account holder has switched it on. */
  readonly includeDeliveryAddress?: boolean
  /** The marketplace currency, used when a total has no symbol. */
  readonly currency?: Currency
}

/** No order cards is only an empty history when the page has the section that holds them. */
function noOrders(page: Elements): Order[] {
  if (page.find(ORDERS_CONTAINER).length === 0) throw pageChanged('orders', orderCards.name)
  return []
}

function numberOf(reader: PageReader, card: Elements): string {
  const found = ORDER_NUMBER_PATTERN.exec(reader.required(card, orderNumber))
  if (!found) throw pageChanged('orders', orderNumber.name)
  return found[0]
}

function asinIn(link: string | undefined): Asin | null {
  const found = ASIN_IN_LINK.exec(link ?? '')
  return found ? parseAsin(found[1]) : null
}

/** One item, or none when the row has no title the extractor can read. */
function toItems(reader: PageReader, row: Elements): OrderItem[] {
  const title = reader.value(row, orderItemTitle)
  if (title === undefined) return []
  return [{ title, asin: asinIn(reader.value(row, orderItemLink)) }]
}

/** The delivery part is not read, and the key is not there, unless it was asked for. */
function deliveryPart(reader: PageReader, card: Elements, options: OrdersOptions): Pick<Order, 'delivery'> {
  return options.includeDeliveryAddress === true ? { delivery: extractDelivery(reader, card) } : {}
}

function toOrder(reader: PageReader, card: Elements, options: OrdersOptions): Order {
  return {
    number: numberOf(reader, card),
    date: reader.value(card, orderDate) ?? null,
    total: readPrice(reader.value(card, orderTotal), options.currency),
    status: reader.value(card, orderStatus) ?? null,
    items: reader.elements(card, orderItems).flatMap(row => toItems(reader, row)),
    ...deliveryPart(reader, card, options),
  }
}

/** Reads the order history. An empty list means the account has no orders on the page. */
export function extractOrders(html: string, options: OrdersOptions): Extracted<Order[]> {
  const reader = new PageReader('orders')
  const page = parsePage(html)
  const cards = reader.elements(page, orderCards)
  if (cards.length === 0) return reader.done(noOrders(page))
  return reader.done(cards.map(card => toOrder(reader, card, options)))
}
