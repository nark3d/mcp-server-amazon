import type { ValueField } from './page-reader.js'
import { attribute, text } from './selector-match.js'

/**
 * Selectors for the product page, in order of preference. They start from the
 * ones the original server used. The rest were found in a saved product page.
 */

export const productTitle: ValueField = {
  name: 'title',
  sources: [text('span#productTitle'), text('h1#title')],
}

/**
 * The one-time price. The hidden copy inside .priceToPay comes first because
 * the whole of .priceToPay can hold the price twice. A browser sometimes
 * leaves the hidden copy empty, and then the whole element is read. The last
 * source is a bare number and needs the marketplace currency.
 */
export const productPrice: ValueField = {
  name: 'price',
  sources: [
    text('.priceToPay .a-offscreen'),
    text('.priceToPay'),
    text('#corePrice_feature_div .a-offscreen'),
    attribute('#twister-plus-price-data-price', 'value'),
  ],
}

export const productRating: ValueField = {
  name: 'rating',
  sources: [
    text('#averageCustomerReviews span.a-size-small.a-color-base'),
    attribute('#acrPopover', 'title'),
    text('#averageCustomerReviews .a-icon-alt'),
  ],
}

export const productReviewCount: ValueField = {
  name: 'review count',
  sources: [attribute('#acrCustomerReviewLink span', 'aria-label'), text('#acrCustomerReviewText')],
}

/** The block Amazon shows in place of the price when a product cannot be bought. */
export const OUT_OF_STOCK_MARKER = '#outOfStock'
