import { describe, expect, it } from 'vitest'
import { waitForSignIn, type LoginWindow } from './wait-for-sign-in.js'

const quick = { timeoutMs: 200, pollMs: 5 }

function windowThat(answers: { open: boolean; account: boolean[] }): LoginWindow {
  const account = [...answers.account]
  return { isOpen: () => answers.open, showsAccount: () => Promise.resolve(account.shift() ?? false) }
}

describe('waitForSignIn', () => {
  it('finishes once the window shows a signed-in account', async () => {
    const window = windowThat({ open: true, account: [false, false, true] })
    expect(await waitForSignIn(window, quick)).toBe('signed-in')
  })

  it('stops when the window is closed', async () => {
    expect(await waitForSignIn(windowThat({ open: false, account: [] }), quick)).toBe('window-closed')
  })

  it('gives up after the timeout', async () => {
    const window = windowThat({ open: true, account: [] })
    expect(await waitForSignIn(window, { timeoutMs: 30, pollMs: 5 })).toBe('timed-out')
  })
})
