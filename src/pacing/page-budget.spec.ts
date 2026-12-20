import { describe, expect, it } from 'vitest'
import { nextPageTurn, type PacingLimits } from './page-budget.js'

const limits: PacingLimits = { minGapMs: 3000, maxPagesPerHour: 3 }
const HOUR = 3_600_000

describe('nextPageTurn', () => {
  it('lets the first page go at once', () => {
    expect(nextPageTurn([], 10_000, limits)).toEqual({ kind: 'go', waitMs: 0 })
  })

  it('waits out the rest of the gap since the last page', () => {
    expect(nextPageTurn([10_000], 11_000, limits)).toEqual({ kind: 'go', waitMs: 2000 })
  })

  it('does not wait when the gap has already passed', () => {
    expect(nextPageTurn([10_000], 20_000, limits)).toEqual({ kind: 'go', waitMs: 0 })
  })

  it('refuses when the hour is used up and says when to try again', () => {
    const history = [100_000, 200_000, 300_000]
    expect(nextPageTurn(history, 400_000, limits)).toEqual({ kind: 'refuse', retryInMs: HOUR - 300_000 })
  })

  it('forgets pages older than an hour', () => {
    const history = [100_000, 200_000, 300_000]
    expect(nextPageTurn(history, 100_000 + HOUR, limits)).toEqual({ kind: 'go', waitMs: 0 })
  })
})
