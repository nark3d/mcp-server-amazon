import { z } from 'zod'
import { DomainError } from './domain-error.js'

export const MIN_QUANTITY = 1
export const MAX_QUANTITY = 10

/** The message starts with the error code so the code reaches the client through zod. */
const INVALID_QUANTITY = `[invalid-quantity] A quantity is a whole number from ${String(MIN_QUANTITY)} to ${String(MAX_QUANTITY)}.`

function isInRange(value: number): boolean {
  return Number.isInteger(value) && value >= MIN_QUANTITY && value <= MAX_QUANTITY
}

export function isQuantity(value: unknown): value is number {
  return typeof value === 'number' && isInRange(value)
}

export function parseQuantity(value: unknown): number {
  if (!isQuantity(value)) throw new DomainError('invalid-quantity', INVALID_QUANTITY)
  return value
}

/** Tool input. The quantity is how many more to add and it is 1 when left out. */
export const quantitySchema = z
  .number({ invalid_type_error: INVALID_QUANTITY, required_error: INVALID_QUANTITY })
  .int(INVALID_QUANTITY)
  .min(MIN_QUANTITY, INVALID_QUANTITY)
  .max(MAX_QUANTITY, INVALID_QUANTITY)
  .default(1)
  .describe('How many more to add to the basket, from 1 to 10. The default is 1.')
