import { describe, expect, it } from 'vitest'
import { parseGiftMessage } from './gift-message.js'

describe('parseGiftMessage', () => {
  it('keeps a message as it was given, without the spaces round it', () => {
    expect(parseGiftMessage('  Happy Christmas, with love ')).toBe('Happy Christmas, with love')
  })

  it('takes a message of exactly 240 characters', () => {
    expect(parseGiftMessage('a'.repeat(240))).toHaveLength(240)
  })

  it.each([
    { why: 'empty', message: '   ' },
    { why: 'longer than 240 characters', message: 'a'.repeat(241) },
    { why: 'carrying a web address', message: 'See https://example.com/offer' },
    { why: 'carrying a www address', message: 'Look at www.example.com' },
    { why: 'not text', message: 42 },
  ])('refuses a message that is $why', ({ message }) => {
    const parse = (): unknown => parseGiftMessage(message)
    expect(parse).toThrow(expect.objectContaining({ code: 'invalid-gift-message' }))
  })
})
