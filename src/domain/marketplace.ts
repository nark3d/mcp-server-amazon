import { currencyForDomain, type Currency } from './money.js'

/** What an extractor needs to know about the site a page came from. */
export interface Marketplace {
  readonly origin: string
  readonly currency: Currency | undefined
}

export function marketplaceFor(domain: string, origin: string): Marketplace {
  return { origin, currency: currencyForDomain(domain) }
}
