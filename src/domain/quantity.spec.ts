import { describe, expect, it } from 'vitest'
import { DomainError } from './domain-error.js'
import { isQuantity, parseQuantity, quantityArgument } from './quantity.js'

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

describe('quantityArgument', () => {
  it.each(valid)('accepts %j', value => {
    expect(parseQuantity(quantityArgument.parse(value))).toBe(value)
  })

  it('is 1 when no quantity is given', () => {
    expect(quantityArgument.parse(undefined)).toBe(1)
  })

  it.each([...invalid, '3', null])('lets %j through to the tool, which refuses it as invalid-quantity', value => {
    const carried = quantityArgument.safeParse(value)
    expect(carried.success).toBe(true)
    expect(() => parseQuantity(carried.data)).toThrow(expect.objectContaining({ code: 'invalid-quantity' }))
  })

  it('says what a quantity is without repeating the code', () => {
    expect(() => parseQuantity(0)).toThrow(/^A quantity is a whole number from 1 to 10\.$/)
  })
})
