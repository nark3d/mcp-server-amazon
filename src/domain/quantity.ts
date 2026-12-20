import { z } from 'zod'
import { DomainError } from './domain-error.js'

export const MIN_QUANTITY = 1
export const MAX_QUANTITY = 10

const INVALID_QUANTITY = `A quantity is a whole number from ${String(MIN_QUANTITY)} to ${String(MAX_QUANTITY)}.`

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

export const quantityArgument = z
  .number()
  .int()
  .min(MIN_QUANTITY)
  .max(MAX_QUANTITY)
  .default(1)
  .catch(Number.NaN)
  .describe('How many more to add to the basket, from 1 to 10. The default is 1.')
