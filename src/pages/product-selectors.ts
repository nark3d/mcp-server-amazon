import type { ValueField } from './page-reader.js'
import { attribute, text } from './selector-match.js'

export const productTitle: ValueField = {
  name: 'title',
  sources: [text('span#productTitle'), text('h1#title')],
}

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

export const OUT_OF_STOCK_MARKER = '#outOfStock'
