import type { ElementsField, ValueField } from './page-reader.js'
import { attribute, SELF, text } from './selector-match.js'

export const orderCards: ElementsField = {
  name: 'orders',
  selectors: ['.order-card', '.js-order-card'],
}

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

export const ORDERS_CONTAINER = '.your-orders-content-container'

export const ORDER_NUMBER_PATTERN = /[A-Z0-9]{3}-\d{7}-\d{7}/
export const ASIN_IN_LINK = /\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?![A-Z0-9])/
