import type { Asin } from './asin.js'
import type { Price } from './money.js'

export interface SearchResult {
  readonly asin: Asin
  readonly title: string
  readonly price: Price | null
  readonly isSponsored: boolean
  readonly link: string
}

export function productLink(origin: string, asin: Asin): string {
  return `${origin}/dp/${asin}`
}
