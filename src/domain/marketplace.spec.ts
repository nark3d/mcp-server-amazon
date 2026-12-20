import { describe, expect, it } from 'vitest'
import { marketplaceFor } from './marketplace.js'

describe('marketplaceFor', () => {
  it('pairs the origin with the currency of the configured marketplace', () => {
    expect(marketplaceFor('amazon.co.uk', 'http://127.0.0.1:4010')).toEqual({
      origin: 'http://127.0.0.1:4010',
      currency: 'GBP',
    })
  })

  it('has no currency for a marketplace it does not know', () => {
    expect(marketplaceFor('amazon.xx', 'https://www.amazon.xx').currency).toBeUndefined()
  })
})
