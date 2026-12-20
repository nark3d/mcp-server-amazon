import type { ElementsField, ValueField } from './page-reader.js'
import { attribute, SELF, text } from './selector-match.js'

/**
 * Selectors for the basket page, in order of preference. The first of each
 * list is the one the original server used. The rest were found in a saved
 * basket page: the row keeps its own copy of the price and quantity in data
 * attributes, and the sections are named with data-name.
 */

/** Rows of the active basket only. Saved-for-later rows sit outside it and carry data-itemtype="saved". */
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
    text('#sc-subtotal-amount-activecart .sc-price'),
    text('.sc-subtotal .sc-price'),
    text('[data-name="Subtotals"] .sc-price'),
  ],
}

/**
 * Elements that only an empty basket has. The first is the class Amazon puts
 * on its empty-basket message. The second is one the original server waited for.
 */
export const EMPTY_BASKET_MARKERS = '.sc-your-amazon-cart-is-empty, .sc-empty-cart-banner'

/** amazon.co.uk says "Basket" where amazon.com says "Cart". */
export const EMPTY_BASKET_WORDING = /Your Amazon (Cart|Basket) is empty/i
