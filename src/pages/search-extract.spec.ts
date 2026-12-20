import { describe, expect, it } from 'vitest'
import { readFixture } from '../../test/fixtures/read-fixture.js'
import { DomainError } from '../domain/domain-error.js'
import { extractSearchResults } from './search-extract.js'

const uk = { origin: 'https://www.amazon.co.uk', currency: 'GBP' } as const
const today = new Date('2026-12-20T12:00:00Z')
const unrated = { rating: null, reviewCount: null, brand: null, delivery: null }

function manyResults(count: number): string {
  const rows = Array.from({ length: count }, (_, index) => {
    const asin = `B0TEST${String(1000 + index)}`
    return `<div role="listitem" data-asin="${asin}"><h2 aria-label="Test Cable ${String(index)}"></h2></div>`
  })
  return `<div class="s-search-results">${rows.join('')}</div>`
}

describe('extractSearchResults', () => {
  it('reads each product with its ASIN, title, price and link', () => {
    const { value, fallbacks } = extractSearchResults(readFixture('search-results.html'), uk, today)
    expect(value).toEqual([
      {
        asin: 'B0TESTAAA1',
        title: 'Test Cable 1m',
        price: { amount: 5.99, currency: 'GBP' },
        isSponsored: true,
        link: 'https://www.amazon.co.uk/dp/B0TESTAAA1',
        ...unrated,
      },
      {
        asin: 'B0TESTAAA3',
        title: 'Test Cable 2m',
        price: { amount: 7.49, currency: 'GBP' },
        isSponsored: false,
        link: 'https://www.amazon.co.uk/dp/B0TESTAAA3',
        ...unrated,
      },
      {
        asin: 'B0TESTAAA5',
        title: 'Test Cable 3m',
        price: null,
        isSponsored: false,
        link: 'https://www.amazon.co.uk/dp/B0TESTAAA5',
        ...unrated,
      },
    ])
    expect(fallbacks).toEqual([])
  })

  it('returns at most 20 products', () => {
    expect(extractSearchResults(manyResults(25), uk, today).value).toHaveLength(20)
  })

  it('returns an empty list, not an error, when the search found nothing', () => {
    expect(extractSearchResults(readFixture('search-no-results.html'), uk, today).value).toEqual([])
  })

  it('reads a changed layout through the fallback selectors and names them', () => {
    const { value, fallbacks } = extractSearchResults(readFixture('search-fallback.html'), uk, today)
    expect(value).toEqual([
      expect.objectContaining({ asin: 'B0TESTAAA1', title: 'Test Cable 1m', isSponsored: true }),
      expect.objectContaining({ asin: 'B0TESTAAA3', title: 'Test Cable 2m', isSponsored: true }),
    ])
    expect(value.map(result => result.price)).toEqual([
      { amount: 5.99, currency: 'GBP' },
      { amount: 7.49, currency: 'GBP' },
    ])
    expect(fallbacks).toEqual(
      expect.arrayContaining([
        { field: 'results', selector: '[data-component-type="s-search-result"]' },
        { field: 'result title', selector: 'a h2 span' },
        { field: 'result title', selector: 'img.s-image@alt' },
        { field: 'result price', selector: '.a-price:not(.a-text-price) > .a-offscreen' },
      ]),
    )
  })

  it('fails with page-changed when there is no results list and nothing says the search was empty', () => {
    const read = (): unknown => extractSearchResults(readFixture('search-unrecognised.html'), uk, today)
    expect(read).toThrow(DomainError)
    expect(read).toThrow(expect.objectContaining({ code: 'page-changed' }))
    expect(read).toThrow(/search page.*results/)
  })

  it('fails with page-changed when there are results and none has a readable title', () => {
    const read = (): unknown => extractSearchResults(readFixture('search-no-titles.html'), uk, today)
    expect(read).toThrow(expect.objectContaining({ code: 'page-changed' }))
    expect(read).toThrow(/search page.*result title/)
  })
})
