import type { ElementsField, ValueField } from './page-reader.js'
import { text } from './selector-match.js'

const TITLE_ID = 'item-block-product-title-'

export const deliveryLines: ElementsField = {
  name: 'delivery lines',
  selectors: [`[id^="${TITLE_ID}"]`],
}

export const deliveryLineTitle: ValueField = {
  name: 'delivery line title',
  sources: [text('.a-truncate-full')],
}

export function lineIdOf(titleId: string): string {
  return titleId.slice(TITLE_ID.length)
}

export function addressChoiceOf(lineId: string): string {
  return `[id="line-item-parent-view-${lineId}"] select[name="line-item-address"]`
}
