import { setTimeout as sleep } from 'node:timers/promises'
import { Unavailable } from './unavailable.js'

const LONGEST_WAIT_WORTH_HOLDING_A_CALL_OPEN_MS = 30_000

function askedPause(error: unknown): number | undefined {
  return error instanceof Unavailable ? error.retryInMs : undefined
}

function worthWaiting(pause: number | undefined): number | undefined {
  return pause !== undefined && pause <= LONGEST_WAIT_WORTH_HOLDING_A_CALL_OPEN_MS ? pause : undefined
}

function pauseBeforeRetry(error: unknown, nextPause: number | undefined): number | undefined {
  if (!(error instanceof Unavailable)) return undefined
  return worthWaiting(askedPause(error) ?? nextPause)
}

export async function retrying<T>(attempt: () => Promise<T>, pauses: readonly number[]): Promise<T> {
  try {
    return await attempt()
  } catch (error) {
    const pause = pauseBeforeRetry(error, pauses[0])
    if (pause === undefined) throw error
    await sleep(pause)
    return retrying(attempt, pauses.slice(1))
  }
}
