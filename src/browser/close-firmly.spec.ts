import { EventEmitter } from 'node:events'
import { setTimeout as sleep } from 'node:timers/promises'
import type { Browser } from 'puppeteer'
import { describe, expect, it } from 'vitest'
import { closeFirmly } from './close-firmly.js'

class FakeChild extends EventEmitter {
  exitCode: number | null = null
  killed = false
  kill(): void {
    this.killed = true
    this.leave()
  }
  leave(): void {
    this.exitCode = 0
    this.emit('exit')
  }
}

function browserWith(child: FakeChild | null, leavesAfterMs?: number): Browser {
  const close = (): Promise<void> => {
    if (leavesAfterMs !== undefined) setTimeout(() => child?.leave(), leavesAfterMs)
    return Promise.resolve()
  }
  return { process: () => child, close } as unknown as Browser
}

describe('closeFirmly', () => {
  it('waits until the browser process has gone, so the profile is free for the next browser', async () => {
    const child = new FakeChild()
    await closeFirmly(browserWith(child, 30), 1000)
    expect({ exitCode: child.exitCode, killed: child.killed }).toEqual({ exitCode: 0, killed: false })
  })

  it('kills a browser that does not leave in time', async () => {
    const child = new FakeChild()
    await closeFirmly(browserWith(child), 20)
    expect(child.killed).toBe(true)
  })

  it('does not wait for a browser with no process', async () => {
    const finished = await Promise.race([closeFirmly(browserWith(null), 1000).then(() => true), sleep(200).then(() => false)])
    expect(finished).toBe(true)
  })
})
