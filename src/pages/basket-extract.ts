import { isAsin, parseAsin } from '../domain/asin.js'
import type { Basket, BasketItem } from '../domain/basket.js'
import type { Currency } from '../domain/money.js'
import {
  basketItemPrice,
  basketItemQuantity,
  basketItemTitle,
  basketRows,
  basketSubtotal,
  EMPTY_BASKET_MARKERS,
  EMPTY_BASKET_WORDING,
} from './basket-selectors.js'
import { parsePage, type Elements } from './html-scope.js'
import { pageChanged } from './page-changed.js'
import { PageReader, type Extracted } from './page-reader.js'
import { readCount, readPrice } from './read-price.js'

const EMPTY_BASKET: Basket = { isEmpty: true, items: [], subtotal: null }

function hasAsin(row: Elements): boolean {
  return isAsin(row.attr('data-asin'))
}

function saysEmpty(page: Elements): boolean {
  return page.find(EMPTY_BASKET_MARKERS).length > 0 || EMPTY_BASKET_WORDING.test(page.text())
}

/** No rows is only an empty basket when the page says so. Otherwise the layout has changed. */
function emptyBasket(page: Elements): Basket {
  if (!saysEmpty(page)) throw pageChanged('basket', 'items')
  return EMPTY_BASKET
}

/** Every row becomes an item. A field that cannot be read is marked, and the row is kept. */
function toItem(reader: PageReader, row: Elements, currency: Currency | undefined): BasketItem {
  return {
    asin: parseAsin(row.attr('data-asin')),
    title: reader.value(row, basketItemTitle) ?? null,
    price: readPrice(reader.value(row, basketItemPrice), currency),
    quantity: readCount(reader.value(row, basketItemQuantity)),
  }
}

/** Reads the basket page. The currency is the marketplace's, used when a price has no symbol. */
export function extractBasket(html: string, currency?: Currency): Extracted<Basket> {
  const reader = new PageReader('basket')
  const page = parsePage(html)
  const rows = reader.elements(page, basketRows).filter(hasAsin)
  if (rows.length === 0) return reader.done(emptyBasket(page))
  const items = rows.map(row => toItem(reader, row, currency))
  const subtotal = readPrice(reader.value(page, basketSubtotal), currency)
  return reader.done({ isEmpty: false, items, subtotal })
}
