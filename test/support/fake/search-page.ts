import { greeting, page } from './layout.js'

export interface FakeResult {
  readonly asin: string
  readonly title: string
  readonly price: string | undefined
  readonly isSponsored: boolean
}

export const FAKE_ASIN = 'B0FAKE0001'
export const DEFAULT_RESULTS: readonly FakeResult[] = [
  { asin: FAKE_ASIN, title: 'Fake kettle', price: '£19.99', isSponsored: false },
]

function priceOf(result: FakeResult): string {
  if (result.price === undefined) return '<span class="a-color-secondary">No featured offers available</span>'
  return `<span class="a-price" data-a-size="xl"><span class="a-offscreen">${result.price}</span></span>
    <span class="a-price a-text-price" data-a-size="b"><span class="a-offscreen">£99.00</span></span>`
}

function row(result: FakeResult): string {
  const label = result.isSponsored ? `Sponsored Ad – ${result.title}` : result.title
  const badge = result.isSponsored ? '<a class="puis-sponsored-label-text"><span>Sponsored</span></a>' : ''
  return `<div role="listitem" data-asin="${result.asin}" data-component-type="s-search-result" class="s-result-item s-asin">
    ${badge}<a class="a-link-normal" href="/Test-Product/dp/${result.asin}/ref=sr_1_1">
      <h2 aria-label="${label}"><span>${result.title}</span></h2></a>
    ${priceOf(result)}</div>`
}

function noResults(term: string): string {
  return `<div class="s-result-item s-widget" data-asin=""><span>No results for</span> <span>${term}</span>.</div>`
}

export function searchPage(term: string, results: readonly FakeResult[]): string {
  const rows = results.length === 0 ? noResults(term) : results.map(row).join('')
  return page(`${greeting('Hello, sign in')}
    <div id="search"><div class="s-main-slot s-result-list s-search-results">
      <div data-asin="" class="s-result-item s-widget"><span>Results</span></div>${rows}</div></div>`)
}

export function cables(count: number): FakeResult[] {
  return Array.from({ length: count }, (_, index) => ({
    asin: `B0CABLE0${String(index + 1).padStart(2, '0')}`,
    title: `Test Cable ${String(index + 1)}m`,
    price: index === 2 ? undefined : `£${String(index + 5)}.49`,
    isSponsored: false,
  }))
}
