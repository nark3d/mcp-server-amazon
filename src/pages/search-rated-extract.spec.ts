import { describe, expect, it } from 'vitest'
import { readFixture } from '../../test/fixtures/read-fixture.js'
import { marketplaceFor } from '../domain/marketplace.js'
import { extractSearchResults } from './search-extract.js'

const today = new Date('2026-12-20T12:00:00Z')
const uk = marketplaceFor('amazon.co.uk', 'https://www.amazon.co.uk')
const [rated, bare] = extractSearchResults(readFixture('search-rated.html'), uk, today).value

describe('extractSearchResults, what helps choose between results', () => {
  it('reads the rating and the full review count', () => {
    expect(rated).toMatchObject({ rating: 4.7, reviewCount: 2563 })
  })

  it('reads the delivery line and its latest arrival date', () => {
    expect(rated.delivery).toEqual({ text: 'FREE delivery Tomorrow, 21 Dec', latestArrival: '2026-12-21' })
  })

  it('has no brand where the page shows none', () => {
    expect(rated.brand).toBeNull()
  })

  it('reads the brand where the page shows one above the title', () => {
    expect(bare).toMatchObject({ title: 'Test Mug', brand: 'Testbrand' })
  })

  it('leaves out what a result does not have', () => {
    expect(bare).toMatchObject({ rating: null, reviewCount: null, delivery: null })
  })
})
