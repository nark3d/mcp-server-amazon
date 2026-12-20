import type { Asin } from '../domain/asin.js'
import { parseMoney, type Currency, type Price } from '../domain/money.js'
import type { Availability, Product } from '../domain/product.js'
import { parsePage, type Elements } from './html-scope.js'
import { PageReader, type Extracted } from './page-reader.js'
import {
  OUT_OF_STOCK_MARKER,
  productPrice,
  productRating,
  productReviewCount,
  productTitle,
} from './product-selectors.js'
import { readDecimal, readWholeNumber } from './read-number.js'

/** No price on the page is null. A price that is there and cannot be read is unknown. */
function priceOf(text: string | undefined, currency: Currency | undefined): Price | null {
  return text === undefined ? null : parseMoney(text, currency)
}

function availabilityOf(page: Elements, price: Price | null): Availability {
  const cannotBeBought = price === null || page.find(OUT_OF_STOCK_MARKER).length > 0
  return cannotBeBought ? 'unavailable' : 'available'
}

/**
 * Reads a product page. The title is required: without it the page is not one
 * the extractor knows. The currency is the marketplace's, used when a price
 * has no symbol.
 */
export function extractProduct(html: string, asin: Asin, currency?: Currency): Extracted<Product> {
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
  })
}
