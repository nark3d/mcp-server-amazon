import type { Asin } from '../domain/asin.js'
import { parseMoney, type Currency, type Price } from '../domain/money.js'
import { latestArrival } from '../domain/delivery-date.js'
import type { Availability, DeliveryEstimate, Product } from '../domain/product.js'
import { parsePage, type Elements } from './html-scope.js'
import { PageReader, type Extracted } from './page-reader.js'
import {
  OUT_OF_STOCK_MARKER,
  productDelivery,
  productFastestDelivery,
  productPrice,
  productRating,
  productReviewCount,
  productTitle,
} from './product-selectors.js'
import { readDecimal, readWholeNumber } from './read-number.js'

function priceOf(text: string | undefined, currency: Currency | undefined): Price | null {
  return text === undefined ? null : parseMoney(text, currency)
}

function availabilityOf(page: Elements, price: Price | null): Availability {
  const cannotBeBought = price === null || page.find(OUT_OF_STOCK_MARKER).length > 0
  return cannotBeBought ? 'unavailable' : 'available'
}

export interface ProductOptions {
  readonly currency?: Currency
  readonly today: Date
}

function estimateFrom(read: string | undefined, today: Date): DeliveryEstimate | null {
  const text = read ?? ''
  const latest = latestArrival(text, today)
  return latest === null ? null : { text, latestArrival: latest }
}

function deliveryOf(reader: PageReader, page: Elements, today: Date): Pick<Product, 'delivery' | 'fastestDelivery'> {
  return {
    delivery: estimateFrom(reader.value(page, productDelivery), today),
    fastestDelivery: estimateFrom(reader.value(page, productFastestDelivery), today),
  }
}

export function extractProduct(html: string, asin: Asin, { currency, today }: ProductOptions): Extracted<Product> {
  const reader = new PageReader('product')
  const page = parsePage(html)
  const title = reader.required(page, productTitle)
  const price = priceOf(reader.value(page, productPrice), currency)
  return reader.done({
    asin,
    title,
    price,
    availability: availabilityOf(page, price),
    rating: readDecimal(reader.value(page, productRating)),
    reviewCount: readWholeNumber(reader.value(page, productReviewCount)),
    ...deliveryOf(reader, page, today),
  })
}
