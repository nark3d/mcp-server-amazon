import { describe, expect, it } from 'vitest'
import { retryAfterMs } from './retry-after.js'

const NOW = Date.parse('2026-12-20T12:00:00Z')

describe('retryAfterMs', () => {
  it.each([
    { header: '120', expected: 120_000 },
    { header: '0', expected: 0 },
    { header: 'Sun, 20 Dec 2026 12:00:30 GMT', expected: 30_000 },
    { header: 'Sun, 20 Dec 2026 11:00:00 GMT', expected: 0 },
  ])('reads "$header" as $expected ms', ({ header, expected }) => {
    expect(retryAfterMs(header, NOW)).toBe(expected)
  })

  it.each([undefined, '', 'soon', '-5'])('gives nothing for %s', header => {
    expect(retryAfterMs(header, NOW)).toBeUndefined()
  })
})
