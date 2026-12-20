import { z } from 'zod'
import { DomainError } from './domain-error.js'

const ASIN = /^[A-Z0-9]{10}$/

const INVALID_ASIN = '[invalid-asin] An ASIN is exactly 10 characters, capital letters and digits only.'

export type Asin = string & { readonly __brand: 'Asin' }

export function isAsin(value: unknown): value is Asin {
  return typeof value === 'string' && ASIN.test(value)
}

export function parseAsin(value: unknown): Asin {
  if (!isAsin(value)) throw new DomainError('invalid-asin', INVALID_ASIN)
  return value
}

export const asinSchema = z
  .string({ invalid_type_error: INVALID_ASIN, required_error: INVALID_ASIN })
  .refine(isAsin, { message: INVALID_ASIN, params: { code: 'invalid-asin' } })
  .describe('The ASIN (Amazon Standard Identification Number) of the product: 10 capital letters and digits.')
