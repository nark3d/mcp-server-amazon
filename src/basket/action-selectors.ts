export const ADD_BUTTONS = ['#add-to-cart-button', 'input[name="submit.add-to-cart"]', '#add-to-cart-button-ubb'] as const

export const ONE_TIME_PURCHASE =
  '::-p-xpath(//div[contains(@class,"accordion-caption")]//span[contains(text(),"One-time purchase")])'

export const QUANTITY_SELECT = 'select#quantity, select[name="quantity"]'
export const QUANTITY_OPTIONS = 'select#quantity option, select[name="quantity"] option'

export const NO_COVER = '#attachSiNoCoverage, #attachSiNoCoverage-eu-enhanced, #attachSiNoCoverage-ld'

export const ADDED_MARKERS =
  '#sw-atc-confirmation, #NATC_SMART_WAGON_CONF_MSG_SUCCESS, #huc-v2-order-row-confirm-text, #attach-added-to-cart-message'

export const ACTIVE_BASKET_SCOPES = ['#sc-active-cart', '[data-name="Active Items"]'] as const

export const DELETE_BUTTONS = [
  'span[data-action="delete-active"] input',
  'input[data-action="delete"]',
  'span[data-action="delete"] input',
  '[data-feature-id="item-delete-button"] input',
  '.sc-action-delete input',
  'span[data-action="delete-active"]',
] as const
