import type { ElementsField, ValueField } from './page-reader.js'
import { attribute, SELF, text } from './selector-match.js'

export const basketRows: ElementsField = {
  name: 'items',
  selectors: [
    '#sc-active-cart [data-asin]',
    '[data-name="Active Items"] [data-asin]',
    '[data-asin][data-itemtype="active"]',
  ],
}

export const basketItemTitle: ValueField = {
  name: 'item title',
  sources: [text('a.sc-product-title .a-truncate-full'), text('.sc-product-title .a-truncate-cut')],
}

export const basketItemPrice: ValueField = {
  name: 'item price',
  sources: [
    text('.apex-price-to-pay-value .a-offscreen'),
    text('.sc-item-price-block .a-price:not(.a-text-price) .a-offscreen'),
    attribute(SELF, 'data-price'),
  ],
}

export const basketItemQuantity: ValueField = {
  name: 'item quantity',
  sources: [
    text('[data-a-selector="value"]'),
    attribute('input[name="quantityBox"]', 'value'),
    attribute(SELF, 'data-quantity'),
  ],
}

export const basketSubtotal: ValueField = {
  name: 'subtotal',
  sources: [
    text('.sc-subtotal .sc-price'),
    text('#sc-subtotal-amount-activecart .sc-price'),
    text('[data-name="Subtotals"] .sc-price'),
  ],
}

export const EMPTY_BASKET_MARKERS = '.sc-your-amazon-cart-is-empty, .sc-empty-cart-banner'

export const EMPTY_BASKET_WORDING = /Your Amazon (Cart|Basket) is empty/i

export const basketItemDelivery: ValueField = {
  name: 'item delivery',
  sources: [text('.udm-primary-delivery-message'), text('.sc-delivery-messaging')],
}

export const basketItemVariants: ElementsField = {
  name: 'item variants',
  selectors: ['.sc-product-variation'],
}

export const GIFT_BOX = '.sc-gift-option input[type="checkbox"]'
