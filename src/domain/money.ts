export type Currency = 'GBP' | 'EUR' | 'USD' | 'CAD' | 'AUD' | 'JPY' | 'INR'

export interface Money {
  readonly amount: number
  readonly currency: Currency
}

/** A price that was on the page and could not be read. It is never guessed. */
export const UNKNOWN_PRICE = 'unknown'

export type Price = Money | typeof UNKNOWN_PRICE

type CurrencyTable = readonly (readonly [string, Currency])[]

/** Markers that mean one currency wherever they appear. */
const UNAMBIGUOUS: CurrencyTable = [
  ['£', 'GBP'],
  ['€', 'EUR'],
  ['₹', 'INR'],
  ['GBP', 'GBP'],
  ['EUR', 'EUR'],
  ['USD', 'USD'],
  ['CAD', 'CAD'],
  ['AUD', 'AUD'],
  ['JPY', 'JPY'],
  ['INR', 'INR'],
]

/** Symbols several currencies share. The marketplace currency wins over these. */
const AMBIGUOUS: CurrencyTable = [
  ['$', 'USD'],
  ['¥', 'JPY'],
]

const MARKETPLACE_CURRENCY = new Map<string, Currency>([
  ['amazon.co.uk', 'GBP'],
  ['amazon.com', 'USD'],
  ['amazon.de', 'EUR'],
  ['amazon.fr', 'EUR'],
  ['amazon.it', 'EUR'],
  ['amazon.es', 'EUR'],
  ['amazon.nl', 'EUR'],
  ['amazon.ie', 'EUR'],
  ['amazon.ca', 'CAD'],
  ['amazon.com.au', 'AUD'],
  ['amazon.co.jp', 'JPY'],
  ['amazon.in', 'INR'],
])

const MARKER = /[£€$¥₹]|\b[A-Z]{3}\b/g
/** 1,234.50 or 1.234,50 or 1 234,50: groups of three, then a different mark before the pence. */
const GROUPED = /^(\d{1,3}(?:([.,\s])\d{3})(?:\2\d{3})*)((?:(?!\2)[.,]\d{1,2})?)$/
/** 24.99 or 24,99 or 5. The empty group keeps the pence in the same place as in GROUPED. */
const PLAIN = /^(\d+)()((?:[.,]\d{1,2})?)$/

function markedCurrency(text: string, table: CurrencyTable): Currency | undefined {
  return table.find(([marker]) => text.includes(marker))?.[1]
}

function currencyOf(text: string, fallback: Currency | undefined): Currency | undefined {
  return markedCurrency(text, UNAMBIGUOUS) ?? fallback ?? markedCurrency(text, AMBIGUOUS)
}

function toAmount(match: RegExpExecArray): number {
  return Number(match[1].replace(/\D/g, '') + match[3].replace(',', '.'))
}

function amountOf(text: string): number | undefined {
  const digits = text.replace(MARKER, '').trim()
  const match = GROUPED.exec(digits) ?? PLAIN.exec(digits)
  return match ? toAmount(match) : undefined
}

/**
 * Reads a price as Amazon prints it. The marketplace currency is used when the
 * text carries no marker of its own, or only one that several currencies share.
 */
export function parseMoney(text: string, marketplaceCurrency?: Currency): Price {
  const currency = currencyOf(text, marketplaceCurrency)
  const amount = amountOf(text)
  if (currency === undefined || amount === undefined) return UNKNOWN_PRICE
  return { amount, currency }
}

export function isKnownPrice(price: Price): price is Money {
  return price !== UNKNOWN_PRICE
}

export function currencyForDomain(domain: string): Currency | undefined {
  return MARKETPLACE_CURRENCY.get(domain)
}
