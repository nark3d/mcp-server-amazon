import { describe, expect, it } from 'vitest'
import { parseAsin } from './asin.js'
import { productLink } from './search-result.js'

describe('productLink', () => {
  it('is the /dp/ address on the marketplace', () => {
    expect(productLink('https://www.amazon.co.uk', parseAsin('B0TESTAAA1'))).toBe(
      'https://www.amazon.co.uk/dp/B0TESTAAA1',
    )
  })
})
