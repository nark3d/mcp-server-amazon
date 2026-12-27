import { describe, expect, it } from 'vitest'
import { pacingLimits, renewalPatience, retryPauses } from './manners.js'

const pacing = { minGapSeconds: 3, maxPagesPerHour: 60 }

describe('pacingLimits', () => {
  it('uses the configured limits against Amazon', () => {
    expect(pacingLimits(pacing, {})).toEqual({ minGapMs: 3000, maxPagesPerHour: 60 })
  })

  it('does not hold the behaviour tests back when they point at the stand-in', () => {
    const limits = pacingLimits(pacing, { MCP_AMAZON_TEST_ORIGIN: 'http://127.0.0.1:1' })
    expect(limits.minGapMs).toBe(0)
  })
})

describe('retryPauses', () => {
  it('allows two retries, the second after a longer pause', () => {
    expect(retryPauses({})).toEqual([2000, 6000])
  })

  it('keeps the pauses short against the stand-in', () => {
    expect(retryPauses({ MCP_AMAZON_TEST_ORIGIN: 'http://127.0.0.1:1' })).toEqual([200, 200])
  })
})

describe('renewalPatience', () => {
  it('gives its own window twenty seconds to show the account on Amazon', () => {
    expect(renewalPatience({})).toEqual({ timeoutMs: 20_000, pollMs: 500 })
  })

  it('keeps the look short against the stand-in', () => {
    expect(renewalPatience({ MCP_AMAZON_TEST_ORIGIN: 'http://127.0.0.1:1' })).toEqual({ timeoutMs: 2000, pollMs: 100 })
  })
})
