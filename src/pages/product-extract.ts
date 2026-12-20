import type { Asin } from '../domain/asin.js'
import { parseMoney, type Currency, type Price } from '../domain/money.js'
import { brandFrom } from '../domain/brand.js'
import { estimateFrom } from '../domain/delivery-estimate.js'
import type { Availability, Product } from '../domain/product.js'
import { parsePage, type Elements } from './html-scope.js'
import { PageReader, type Extracted } from './page-reader.js'
import {
  OUT_OF_STOCK_MARKER,
  productBrand,
  productDelivery,
  productDeliveryNote,
  productFastestDelivery,
  productPrice,
  productRating,
  productReviewCount,
  productTitle,
} from './product-selectors.js'
import { variantsOf } from './product-variants.js'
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

function deliveryOf(reader: PageReader, page: Elements, today: Date): Pick<Product, 'delivery' | 'fastestDelivery'> {
  return {
    delivery: estimateFrom(reader.value(page, productDelivery), today),
    fastestDelivery: estimateFrom(reader.value(page, productFastestDelivery), today),
  }
}

function reviewsOf(reader: PageReader, page: Elements): Pick<Product, 'rating' | 'reviewCount'> {
  return {
    rating: readDecimal(reader.value(page, productRating)),
    reviewCount: readWholeNumber(reader.value(page, productReviewCount)),
  }
}

function aboutTheItem(reader: PageReader, page: Elements): Pick<Product, 'deliveryNote' | 'brand' | 'variants'> {
  return {
    deliveryNote: reader.value(page, productDeliveryNote) ?? null,
    brand: brandFrom(reader.value(page, productBrand)),
    variants: variantsOf(reader, page),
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
    ...reviewsOf(reader, page),
    ...deliveryOf(reader, page, today),
    ...aboutTheItem(reader, page),
  })
}
