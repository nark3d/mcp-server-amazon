import { isAsin, parseAsin } from '../domain/asin.js'
import type { Marketplace } from '../domain/marketplace.js'
import { parseMoney, type Price } from '../domain/money.js'
import { productLink, type SearchResult } from '../domain/search-result.js'
import { parsePage, type Elements } from './html-scope.js'
import { pageChanged } from './page-changed.js'
import { PageReader, type Extracted } from './page-reader.js'
import { resultExtras } from './search-result-extras.js'
import {
  NO_RESULTS_WORDING,
  RESULTS_LIST,
  searchResultPrice,
  searchResultTitle,
  searchRows,
  SPONSORED_LABEL,
  SPONSORED_ROW,
  SPONSORED_TITLE_PREFIX,
} from './search-selectors.js'

export const MAX_SEARCH_RESULTS = 20

function hasAsin(row: Elements): boolean {
  return isAsin(row.attr('data-asin'))
}

function noResults(page: Elements): SearchResult[] {
  const isEmptySearch = page.find(RESULTS_LIST).length > 0 || NO_RESULTS_WORDING.test(page.text())
  if (!isEmptySearch) throw pageChanged('search', searchRows.name)
  return []
}

function isSponsored(row: Elements, label: string): boolean {
  return SPONSORED_TITLE_PREFIX.test(label) || row.is(SPONSORED_ROW) || row.find(SPONSORED_LABEL).length > 0
}

function priceOf(text: string | undefined, marketplace: Marketplace): Price | null {
  return text === undefined ? null : parseMoney(text, marketplace.currency)
}

interface Search {
  readonly marketplace: Marketplace
  readonly today: Date
}

function toResults(reader: PageReader, row: Elements, { marketplace, today }: Search): SearchResult[] {
  const label = reader.value(row, searchResultTitle)
  if (label === undefined) return []
  const asin = parseAsin(row.attr('data-asin'))
  const title = label.replace(SPONSORED_TITLE_PREFIX, '')
  const price = priceOf(reader.value(row, searchResultPrice), marketplace)
  const link = productLink(marketplace.origin, asin)
  return [{ asin, title, price, isSponsored: isSponsored(row, label), link, ...resultExtras(reader, row, today) }]
}

export function extractSearchResults(html: string, marketplace: Marketplace, today: Date): Extracted<SearchResult[]> {
  const reader = new PageReader('search')
  const page = parsePage(html)
  const rows = reader.elements(page, searchRows).filter(hasAsin).slice(0, MAX_SEARCH_RESULTS)
  if (rows.length === 0) return reader.done(noResults(page))
  const results = rows.flatMap(row => toResults(reader, row, { marketplace, today }))
  if (results.length === 0) throw pageChanged('search', searchResultTitle.name)
  return reader.done(results)
}
