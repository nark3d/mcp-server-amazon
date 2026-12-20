import { setTimeout as sleep } from 'node:timers/promises'

const ATTEMPTS = 50
const PAUSE_MS = 100

/** Waits for something that arrives a moment later, such as a line in the server log. */
export async function eventually(isTrue: () => boolean): Promise<boolean> {
  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    if (isTrue()) return true
    await sleep(PAUSE_MS)
  }
  return false
}
