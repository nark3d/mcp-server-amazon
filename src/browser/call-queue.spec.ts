import { setTimeout as sleep } from 'node:timers/promises'
import { describe, expect, it } from 'vitest'
import { CallQueue } from './call-queue.js'

describe('CallQueue', () => {
  it('starts the second task only after the first has finished', async () => {
    const queue = new CallQueue()
    const events: string[] = []
    const slow = queue.run(async () => {
      events.push('first starts')
      await sleep(20)
      events.push('first ends')
    })
    const fast = queue.run(() => Promise.resolve(events.push('second starts')))
    await Promise.all([slow, fast])
    expect(events).toEqual(['first starts', 'first ends', 'second starts'])
  })

  it('gives each caller its own result', async () => {
    const queue = new CallQueue()
    expect(await queue.run(() => Promise.resolve('basket'))).toBe('basket')
  })

  it('carries on after a task fails', async () => {
    const queue = new CallQueue()
    await expect(queue.run(() => Promise.reject(new Error('broken')))).rejects.toThrow('broken')
    expect(await queue.run(() => Promise.resolve('next'))).toBe('next')
  })
})
