import { setTimeout as sleep } from 'node:timers/promises'
import { ToolError } from '../tools/tool-error.js'
import { nextPageTurn, type PacingLimits } from './page-budget.js'

const MINUTE_MS = 60_000
const REMEMBERED_PAGES = 1000

export interface Clock {
  now(): number
  sleep(ms: number): Promise<unknown>
}

const systemClock: Clock = { now: () => Date.now(), sleep: ms => sleep(ms) }

function refusal(retryInMs: number): ToolError {
  const minutes = String(Math.ceil(retryInMs / MINUTE_MS))
  return new ToolError('rate-limited', `The hourly limit on Amazon pages is used up. Try again in ${minutes} minutes.`)
}

export class Pacer {
  private opened: number[] = []

  constructor(
    private readonly limits: PacingLimits,
    private readonly clock: Clock = systemClock,
  ) {}

  async takeTurn(): Promise<void> {
    const turn = nextPageTurn(this.opened, this.clock.now(), this.limits)
    if (turn.kind === 'refuse') throw refusal(turn.retryInMs)
    await this.clock.sleep(turn.waitMs)
    this.opened = [...this.opened, this.clock.now()].slice(-REMEMBERED_PAGES)
  }
}
