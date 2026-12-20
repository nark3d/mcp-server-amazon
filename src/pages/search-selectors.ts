import type { ElementsField, ValueField } from './page-reader.js'
import { attribute, text } from './selector-match.js'

export const searchRows: ElementsField = {
  name: 'results',
  selectors: ['[role="listitem"][data-asin]', '[data-component-type="s-search-result"]', '.s-result-item.s-asin'],
}

export const searchResultTitle: ValueField = {
  name: 'result title',
  sources: [attribute('h2[aria-label]', 'aria-label'), text('a h2 span'), attribute('img.s-image', 'alt')],
}

export const searchResultPrice: ValueField = {
  name: 'result price',
  sources: [
    text('span.a-price[data-a-size="xl"] > span.a-offscreen'),
    text('.a-price:not(.a-text-price) > .a-offscreen'),
  ],
}

export const SPONSORED_TITLE_PREFIX = /^Sponsored Ad\s*[–-]\s*/
export const SPONSORED_LABEL = '.puis-sponsored-label-text'
export const SPONSORED_ROW = '.AdHolder'

export const RESULTS_LIST = '.s-search-results, .s-main-slot'
export const NO_RESULTS_WORDING = /No results for/i
