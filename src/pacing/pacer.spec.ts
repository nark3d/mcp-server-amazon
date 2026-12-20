import { describe, expect, it } from 'vitest'
import { Pacer, type Clock } from './pacer.js'

function fakeClock(): Clock & { slept: number[] } {
  let time = 1_000_000
  const slept: number[] = []
  return {
    slept,
    now: () => time,
    sleep: (ms: number): Promise<void> => {
      slept.push(ms)
      time += ms
      return Promise.resolve()
    },
  }
}

describe('Pacer', () => {
  it('lets the first page through at once and makes the second wait out the gap', async () => {
    const clock = fakeClock()
    const pacer = new Pacer({ minGapMs: 3000, maxPagesPerHour: 10 }, clock)
    await pacer.takeTurn()
    await pacer.takeTurn()
    expect(clock.slept).toEqual([0, 3000])
  })

  it('refuses with rate-limited once the hour is used up', async () => {
    const pacer = new Pacer({ minGapMs: 0, maxPagesPerHour: 2 }, fakeClock())
    await pacer.takeTurn()
    await pacer.takeTurn()
    await expect(pacer.takeTurn()).rejects.toMatchObject({ code: 'rate-limited' })
  })
})
