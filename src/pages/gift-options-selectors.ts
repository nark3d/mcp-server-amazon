import type { ElementsField, ValueField } from './page-reader.js'
import { text } from './selector-match.js'

export const giftItems: ElementsField = {
  name: 'gift items',
  selectors: ['#main-continue-form [id^="item-"]', '#checkout-gift-options-panel [id^="item-"]'],
}

export const giftItemTitle: ValueField = {
  name: 'gift item title',
  sources: [text('.a-truncate-full')],
}

export const GIFT_ITEM_VARIANT = '.a-color-secondary .a-truncate-full'
export const IS_GIFT_BOX = 'input[id^="toggle-gift-item-checkbox-"]'
export const GIFT_MESSAGE = 'textarea[id^="message-area-"]'
export const GIFT_WRAP_BOX = 'input[id^="gift-wrap-checkbox-"]'
export const SAVE_GIFT_OPTIONS = '#checkout-primary-continue-button-id input[type="submit"]'

export function isGiftBoxOf(index: number): string {
  return `#toggle-gift-item-checkbox-${String(index)}`
}

export function messageAreaOf(index: number): string {
  return `#message-area-${String(index)}`
}

export function wrapBoxOf(index: number): string {
  return `#gift-wrap-checkbox-${String(index)}`
}

export function shownWarningsOf(index: number): string {
  return `[id^="message-"][id$="-warning-${String(index)}"]:not(.aok-hidden)`
}
