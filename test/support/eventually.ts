import { setTimeout as sleep } from 'node:timers/promises'

const ATTEMPTS = 50
const PAUSE_MS = 100

export function eventually(isTrue: () => boolean, attempts: number = ATTEMPTS): Promise<boolean> {
  return poll(isTrue, attempts)
}

async function poll(isTrue: () => boolean, attempts: number): Promise<boolean> {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    if (isTrue()) return true
    await sleep(PAUSE_MS)
  }
  return false
}
