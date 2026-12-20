import { isAsin, parseAsin } from '../domain/asin.js'
import type { Basket, BasketItem } from '../domain/basket.js'
import { estimateFrom } from '../domain/delivery-estimate.js'
import type { Currency } from '../domain/money.js'
import { variantsFrom } from '../domain/variant.js'
import {
  basketItemDelivery,
  basketItemPrice,
  basketItemQuantity,
  basketItemTitle,
  basketItemVariants,
  basketRows,
  basketSubtotal,
  EMPTY_BASKET_MARKERS,
  EMPTY_BASKET_WORDING,
  GIFT_BOX,
} from './basket-selectors.js'
import { cleanText } from './clean-text.js'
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

function emptyBasket(page: Elements): Basket {
  if (!saysEmpty(page)) throw pageChanged('basket', 'items')
  return EMPTY_BASKET
}

export interface BasketOptions {
  readonly currency?: Currency
  readonly today: Date
}

type BesideTheItem = Pick<BasketItem, 'delivery' | 'variants' | 'isGift'>

function isGift(row: Elements): boolean | null {
  const box = row.find(GIFT_BOX).first()
  return box.length === 0 ? null : box.attr('checked') !== undefined
}

function besideTheItem(reader: PageReader, row: Elements, today: Date): BesideTheItem {
  const lines = reader.elements(row, basketItemVariants).map(line => cleanText(line.text()))
  return {
    delivery: estimateFrom(reader.value(row, basketItemDelivery), today),
    variants: variantsFrom(lines),
    isGift: isGift(row),
  }
}

function toItem(reader: PageReader, row: Elements, { currency, today }: BasketOptions): BasketItem {
  return {
    asin: parseAsin(row.attr('data-asin')),
    title: reader.value(row, basketItemTitle) ?? null,
    price: readPrice(reader.value(row, basketItemPrice), currency),
    quantity: readCount(reader.value(row, basketItemQuantity)),
    ...besideTheItem(reader, row, today),
  }
}

export function extractBasket(html: string, options: BasketOptions): Extracted<Basket> {
  const reader = new PageReader('basket')
  const page = parsePage(html)
  const rows = reader.elements(page, basketRows).filter(hasAsin)
  if (rows.length === 0) return reader.done(emptyBasket(page))
  const items = rows.map(row => toItem(reader, row, options))
  const subtotal = readPrice(reader.value(page, basketSubtotal), options.currency)
  return reader.done({ isEmpty: false, items, subtotal })
}
