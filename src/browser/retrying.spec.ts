import { describe, expect, it } from 'vitest'
import { retrying } from './retrying.js'
import { Unavailable } from './unavailable.js'

function failing(times: number, error: Error): { attempts: number; run: () => Promise<string> } {
  const state = {
    attempts: 0,
    run: (): Promise<string> => {
      state.attempts += 1
      return state.attempts <= times ? Promise.reject(error) : Promise.resolve('page')
    },
  }
  return state
}

describe('retrying', () => {
  it('tries again after a transient failure', async () => {
    const work = failing(1, new Unavailable())
    expect(await retrying(work.run, [1, 1])).toBe('page')
    expect(work.attempts).toBe(2)
  })

  it('gives up after the pauses run out', async () => {
    const work = failing(5, new Unavailable())
    await expect(retrying(work.run, [1, 1])).rejects.toMatchObject({ code: 'amazon-unavailable' })
    expect(work.attempts).toBe(3)
  })

  it('never retries any other failure', async () => {
    const work = failing(5, new Error('robot check'))
    await expect(retrying(work.run, [1, 1])).rejects.toThrow('robot check')
    expect(work.attempts).toBe(1)
  })

  it('gives up at once when Amazon asks for a long wait', async () => {
    const work = failing(5, new Unavailable(600_000))
    await expect(retrying(work.run, [1, 1])).rejects.toMatchObject({ code: 'amazon-unavailable' })
    expect(work.attempts).toBe(1)
  })

  it('waits as long as Amazon asks when that is short', async () => {
    const work = failing(1, new Unavailable(5))
    expect(await retrying(work.run, [100_000])).toBe('page')
  })
})
