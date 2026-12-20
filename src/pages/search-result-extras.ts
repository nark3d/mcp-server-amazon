import { brandFrom } from '../domain/brand.js'
import { estimateFrom } from '../domain/delivery-estimate.js'
import type { SearchResult } from '../domain/search-result.js'
import type { Elements } from './html-scope.js'
import type { PageReader } from './page-reader.js'
import { readDecimal, readWholeNumber } from './read-number.js'
import {
  searchResultBrand,
  searchResultDelivery,
  searchResultRating,
  searchResultReviewCount,
} from './search-selectors.js'

type Extras = Pick<SearchResult, 'rating' | 'reviewCount' | 'brand' | 'delivery'>

export function resultExtras(reader: PageReader, row: Elements, today: Date): Extras {
  return {
    rating: readDecimal(reader.value(row, searchResultRating)),
    reviewCount: readWholeNumber(reader.value(row, searchResultReviewCount)),
    brand: brandFrom(reader.value(row, searchResultBrand)),
    delivery: estimateFrom(reader.value(row, searchResultDelivery), today),
  }
}
