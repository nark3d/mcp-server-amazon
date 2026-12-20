import type { ElementsField, ValueField } from './page-reader.js'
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

const PRIMARY_DELIVERY = '[id^="mir-layout-DELIVERY_BLOCK-slot-PRIMARY_DELIVERY_MESSAGE"]'
const FASTEST_DELIVERY = '[id^="mir-layout-DELIVERY_BLOCK-slot-SECONDARY_DELIVERY_MESSAGE"]'
const DELIVERY_TIME = 'data-csa-c-delivery-time'

export const productDelivery: ValueField = {
  name: 'delivery',
  sources: [
    attribute(`${PRIMARY_DELIVERY} [${DELIVERY_TIME}]`, DELIVERY_TIME),
    text(PRIMARY_DELIVERY),
    text('#deliveryBlockMessage'),
  ],
}

export const productFastestDelivery: ValueField = {
  name: 'fastest delivery',
  sources: [attribute(`${FASTEST_DELIVERY} [${DELIVERY_TIME}]`, DELIVERY_TIME), text(FASTEST_DELIVERY)],
}

export const OUT_OF_STOCK_MARKER = '#outOfStock'

export const productDeliveryNote: ValueField = {
  name: 'delivery note',
  sources: [text('#mir-layout-DELIVERY_BLOCK-slot-HOLIDAY_DELIVERY_MESSAGE')],
}

export const productBrand: ValueField = {
  name: 'brand',
  sources: [text('#bylineInfo')],
}

export const productVariants: ElementsField = {
  name: 'variants',
  selectors: ['[id^="inline-twister-expanded-dimension-text-"]'],
}

export const VARIANT_ID_PREFIX = 'inline-twister-expanded-dimension-text-'
