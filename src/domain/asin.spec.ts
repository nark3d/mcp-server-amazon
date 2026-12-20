import { describe, expect, it } from 'vitest'
import { asinSchema, isAsin, parseAsin } from './asin.js'
import { DomainError } from './domain-error.js'

const valid = ['B0TESTAAA1', '0123456789', 'ABCDEFGHIJ']
const invalid = ['b0testaaa1', 'B0TEST', 'B0TESTAAA1X', 'B0-TEST_A!', '"] , [data-asin"', '', ' B0TESTAAA1', 'B0TESTAAA1\n']

describe('isAsin', () => {
  it.each(valid)('accepts %j', value => {
    expect(isAsin(value)).toBe(true)
  })

  it.each(invalid)('refuses %j', value => {
    expect(isAsin(value)).toBe(false)
  })

  it.each([undefined, null, 1234567890, {}])('refuses the non-string %j', value => {
    expect(isAsin(value)).toBe(false)
  })
})

describe('parseAsin', () => {
  it('returns a valid ASIN unchanged', () => {
    expect(parseAsin('B0TESTAAA1')).toBe('B0TESTAAA1')
  })

  it.each(invalid)('throws invalid-asin for %j', value => {
    expect(() => parseAsin(value)).toThrow(DomainError)
    expect(() => parseAsin(value)).toThrow(expect.objectContaining({ code: 'invalid-asin' }))
  })
})

describe('asinSchema', () => {
  it.each(valid)('accepts %j', value => {
    expect(asinSchema.parse(value)).toBe(value)
  })

  it.each([...invalid, 42, undefined])('refuses %j with the code invalid-asin', value => {
    const result = asinSchema.safeParse(value)
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toMatch(/^\[invalid-asin\] /)
  })
})
