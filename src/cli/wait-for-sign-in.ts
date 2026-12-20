import { setTimeout as sleep } from 'node:timers/promises'

export type LoginOutcome = 'signed-in' | 'window-closed' | 'timed-out'

export interface LoginWindow {
  isOpen(): boolean
  showsAccount(): Promise<boolean>
}

export interface Patience {
  readonly timeoutMs: number
  readonly pollMs: number
}

async function look(window: LoginWindow): Promise<LoginOutcome | undefined> {
  if (!window.isOpen()) return 'window-closed'
  return (await window.showsAccount()) ? 'signed-in' : undefined
}

export async function waitForSignIn(window: LoginWindow, patience: Patience): Promise<LoginOutcome> {
  const deadline = Date.now() + patience.timeoutMs
  while (Date.now() < deadline) {
    const outcome = await look(window)
    if (outcome !== undefined) return outcome
    await sleep(patience.pollMs)
  }
  return 'timed-out'
}
