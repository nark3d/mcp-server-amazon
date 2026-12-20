import { describe, expect, it } from 'vitest'
import { DomainError } from './domain-error.js'
import { isQuantity, parseQuantity, quantitySchema } from './quantity.js'

const valid = [1, 2, 5, 10]
const invalid = [0, -1, 11, 1.5, Number.NaN, Number.POSITIVE_INFINITY]

describe('isQuantity', () => {
  it.each(valid)('accepts %j', value => {
    expect(isQuantity(value)).toBe(true)
  })

  it.each([...invalid, '3', null, undefined])('refuses %j', value => {
    expect(isQuantity(value)).toBe(false)
  })
})

describe('parseQuantity', () => {
  it('returns a valid quantity unchanged', () => {
    expect(parseQuantity(3)).toBe(3)
  })

  it.each(invalid)('throws invalid-quantity for %j', value => {
    expect(() => parseQuantity(value)).toThrow(DomainError)
    expect(() => parseQuantity(value)).toThrow(expect.objectContaining({ code: 'invalid-quantity' }))
  })
})

describe('quantitySchema', () => {
  it.each(valid)('accepts %j', value => {
    expect(quantitySchema.parse(value)).toBe(value)
  })

  it('is 1 when no quantity is given', () => {
    expect(quantitySchema.parse(undefined)).toBe(1)
  })

  it.each([...invalid, '3', null])('refuses %j with the code invalid-quantity', value => {
    const result = quantitySchema.safeParse(value)
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toMatch(/^\[invalid-quantity\] /)
  })
})
