import { parseMoney, UNKNOWN_PRICE, type Currency, type Price } from '../domain/money.js'

export function readPrice(text: string | undefined, currency: Currency | undefined): Price {
  return text === undefined ? UNKNOWN_PRICE : parseMoney(text, currency)
}

export function readCount(text: string | undefined): number | null {
  return /^\d+$/.test(text ?? '') ? Number(text) : null
}
