import type { ElementsField, ValueField } from './page-reader.js'
import { attribute, text } from './selector-match.js'

/**
 * Selectors for the search page, in order of preference. They start from the
 * ones the original server used. The rest were found in a saved search page,
 * where every product row also carries data-component-type and the s-asin class.
 */

export const searchRows: ElementsField = {
  name: 'results',
  selectors: ['[role="listitem"][data-asin]', '[data-component-type="s-search-result"]', '.s-result-item.s-asin'],
}

/** The second source asks for a link around the heading, which leaves out the brand heading some rows have. */
export const searchResultTitle: ValueField = {
  name: 'result title',
  sources: [attribute('h2[aria-label]', 'aria-label'), text('a h2 span'), attribute('img.s-image', 'alt')],
}

/** The price to pay. The struck-through price and the price per unit carry a-text-price. */
export const searchResultPrice: ValueField = {
  name: 'result price',
  sources: [
    text('span.a-price[data-a-size="xl"] > span.a-offscreen'),
    text('.a-price:not(.a-text-price) > .a-offscreen'),
  ],
}

/** A sponsored row says so in its title, in a label and in a class. Any one of them is enough. */
export const SPONSORED_TITLE_PREFIX = /^Sponsored Ad\s*[–-]\s*/
export const SPONSORED_LABEL = '.puis-sponsored-label-text'
export const SPONSORED_ROW = '.AdHolder'

/** The list that holds the results. It is there even when a search finds nothing. */
export const RESULTS_LIST = '.s-search-results, .s-main-slot'
export const NO_RESULTS_WORDING = /No results for/i
