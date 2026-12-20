import type { ElementsField, ValueField } from './page-reader.js'
import { attribute, SELF, text } from './selector-match.js'

/**
 * Selectors for the order history, in order of preference. They start from the
 * ones the original server used. The rest were found in a saved order history.
 */

export const orderCards: ElementsField = {
  name: 'orders',
  selectors: ['.order-card', '.js-order-card'],
}

/** The last source is the link to the order's own page, which carries the number. */
export const orderNumber: ValueField = {
  name: 'order number',
  sources: [
    text('.yohtmlc-order-id span:last-child'),
    text('.yohtmlc-order-id'),
    attribute('a[href*="orderID="]', 'href'),
  ],
}

const HEADER_ITEM = '.order-header__header-list-item'

function labelled(label: string): string {
  return `${HEADER_ITEM}:has(.a-text-caps:icontains("${label}")) .a-size-base`
}

/**
 * The header is read by its label first, because a value found by position
 * alone would be wrong without a sign if Amazon reordered the header. The
 * original server read by position, and that is the fallback.
 */
export const orderDate: ValueField = {
  name: 'date',
  sources: [text(labelled('order placed')), text(`${HEADER_ITEM} .a-size-base`)],
}

export const orderTotal: ValueField = {
  name: 'total',
  sources: [text(labelled('total')), text(`.order-header .a-column:nth-child(2) ${HEADER_ITEM} .a-size-base`)],
}

export const orderStatus: ValueField = {
  name: 'status',
  sources: [text('.delivery-box__primary-text'), text('.yohtmlc-shipment-status-primaryText')],
}

export const orderItems: ElementsField = {
  name: 'items',
  selectors: ['.item-box', '.yohtmlc-product-title'],
}

export const orderItemTitle: ValueField = {
  name: 'item title',
  sources: [text('.yohtmlc-product-title a'), text('.yohtmlc-product-title'), text(SELF)],
}

export const orderItemLink: ValueField = {
  name: 'item link',
  sources: [
    attribute('.yohtmlc-product-title a', 'href'),
    attribute('.product-image a', 'href'),
    attribute('a[href*="/dp/"]', 'href'),
  ],
}

/** The pop-over that holds the delivery name and address. Personal data. */
export const deliveryDetails: ElementsField = {
  name: 'delivery details',
  selectors: ['.yohtmlc-recipient .a-popover-preload', '.a-popover-preload', '[id^="a-popover-shippingAddress"]'],
}

export const deliveryName: ValueField = {
  name: 'delivery name',
  sources: [
    text('.yohtmlc-recipient .a-popover-preload h5'),
    text('.a-popover-preload h5'),
    text('[id^="a-popover-shippingAddress"] h5'),
    text('.yohtmlc-recipient .a-popover-trigger'),
  ],
}

/** The section that holds the order list. It is there even when there are no orders. */
export const ORDERS_CONTAINER = '.your-orders-content-container'

export const ORDER_NUMBER_PATTERN = /[A-Z0-9]{3}-\d{7}-\d{7}/
export const ASIN_IN_LINK = /\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?![A-Z0-9])/
