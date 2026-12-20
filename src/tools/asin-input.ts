import { z } from 'zod'

export const asinInput = z
  .string()
  .length(10, { message: 'ASIN must be a 10-character string.' })
  .describe('The ASIN (Amazon Standard Identification Number) of the product. A 10-character string.')
