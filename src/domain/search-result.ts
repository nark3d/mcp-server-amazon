import type { Asin } from './asin.js'
import type { Price } from './money.js'

export interface SearchResult {
  readonly asin: Asin
  readonly title: string
  /** Null when the result shows no price. */
  readonly price: Price | null
  readonly isSponsored: boolean
  readonly link: string
}

/** The short product address. It carries no tracking and works on every marketplace. */
export function productLink(origin: string, asin: Asin): string {
  return `${origin}/dp/${asin}`
}
