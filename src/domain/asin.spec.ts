import { describe, expect, it } from 'vitest'
import { asinArgument, isAsin, parseAsin } from './asin.js'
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

describe('asinArgument', () => {
  it.each(valid)('accepts %j', value => {
    expect(parseAsin(asinArgument.parse(value))).toBe(value)
  })

  it.each([...invalid, 42, undefined])('lets %j through to the tool, which refuses it as invalid-asin', value => {
    const carried = asinArgument.safeParse(value)
    expect(carried.success).toBe(true)
    expect(() => parseAsin(carried.data)).toThrow(expect.objectContaining({ code: 'invalid-asin' }))
  })

  it('says what an ASIN is without repeating the code', () => {
    expect(() => parseAsin('B0TEST')).toThrow(/^An ASIN is exactly 10 characters/)
  })
})
