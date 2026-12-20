import { parseMoney, UNKNOWN_PRICE, type Currency, type Price } from '../domain/money.js'

/** A price that was looked for on the page. Not found and not readable both come back as unknown. */
export function readPrice(text: string | undefined, currency: Currency | undefined): Price {
  return text === undefined ? UNKNOWN_PRICE : parseMoney(text, currency)
}

/** A whole number such as a quantity. Anything else is null. */
export function readCount(text: string | undefined): number | null {
  return /^\d+$/.test(text ?? '') ? Number(text) : null
}
