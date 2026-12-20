import { describe, expect, it } from 'vitest'
import { readDecimal, readWholeNumber } from './read-number.js'

describe('readDecimal', () => {
  it.each([
    ['4.5', 4.5],
    ['4.5 out of 5 stars', 4.5],
    ['4,5 von 5 Sternen', 4.5],
    ['5 out of 5 stars', 5],
  ])('reads %j as %d', (text, expected) => {
    expect(readDecimal(text)).toBe(expected)
  })

  it.each([undefined, '', 'No reviews'])('is null for %j', text => {
    expect(readDecimal(text)).toBeNull()
  })
})

describe('readWholeNumber', () => {
  it.each([
    ['1,234 Reviews', 1234],
    ['(1,234)', 1234],
    ['5.366 Bewertungen', 5366],
    ['7 ratings', 7],
  ])('reads %j as %d', (text, expected) => {
    expect(readWholeNumber(text)).toBe(expected)
  })

  it.each([undefined, '', 'No reviews'])('is null for %j', text => {
    expect(readWholeNumber(text)).toBeNull()
  })
})
