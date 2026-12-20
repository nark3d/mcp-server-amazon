import { describe, expect, it } from 'vitest'
import { brandFrom } from './brand.js'

describe('brandFrom', () => {
  it.each([
    { byline: 'Visit the Yankee Candle Store', brand: 'Yankee Candle' },
    { byline: 'Brand: Wick & Windsor', brand: 'Wick & Windsor' },
    { byline: 'Testbrand', brand: 'Testbrand' },
  ])('reads "$byline" as $brand', ({ byline, brand }) => {
    expect(brandFrom(byline)).toBe(brand)
  })

  it.each([undefined, '', 'Brand:'])('finds no brand in %s', byline => {
    expect(brandFrom(byline)).toBeNull()
  })
})
