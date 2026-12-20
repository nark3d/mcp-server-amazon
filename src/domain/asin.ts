import { z } from 'zod'
import { DomainError } from './domain-error.js'

const ASIN = /^[A-Z0-9]{10}$/

/** The message starts with the error code so the code reaches the client through zod. */
const INVALID_ASIN = '[invalid-asin] An ASIN is exactly 10 characters, capital letters and digits only.'

/** A string that has been checked. Only a checked ASIN may be put into a URL or a selector. */
export type Asin = string & { readonly __brand: 'Asin' }

export function isAsin(value: unknown): value is Asin {
  return typeof value === 'string' && ASIN.test(value)
}

export function parseAsin(value: unknown): Asin {
  if (!isAsin(value)) throw new DomainError('invalid-asin', INVALID_ASIN)
  return value
}

/** Tool input. Anything but a real ASIN is refused before a request is made. */
export const asinSchema = z
  .string({ invalid_type_error: INVALID_ASIN, required_error: INVALID_ASIN })
  .refine(isAsin, { message: INVALID_ASIN, params: { code: 'invalid-asin' } })
  .describe('The ASIN (Amazon Standard Identification Number) of the product: 10 capital letters and digits.')
