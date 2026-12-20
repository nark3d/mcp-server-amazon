import type { Page } from 'puppeteer'
import { describe, expect, it } from 'vitest'
import { Pacer } from '../pacing/pacer.js'
import { ToolError } from '../tools/tool-error.js'
import { AmazonBrowser } from './amazon-browser.js'
import type { BrowserSession } from './session.js'

function fakeSession(): { session: BrowserSession; closes: number } {
  const state = { closes: 0, session: undefined as unknown as BrowserSession }
  state.session = {
    withPage: <T>(use: (page: Page) => Promise<T>): Promise<T> => use(undefined as unknown as Page),
    close: (): Promise<void> => {
      state.closes += 1
      return Promise.resolve()
    },
  } as unknown as BrowserSession
  return state
}

function browserOn(session: BrowserSession): AmazonBrowser {
  return new AmazonBrowser(session, { pacer: new Pacer({ minGapMs: 0, maxPagesPerHour: 10 }), retryPauses: [], keepPage: () => undefined })
}

describe('AmazonBrowser', () => {
  it.each(['signed-out', 'robot-check'] as const)(
    'closes its browser at once on %s, so the login window can use the profile',
    async code => {
      const fake = fakeSession()
      const work = browserOn(fake.session).use(() => Promise.reject(new ToolError(code, 'needs the account holder')))
      await expect(work).rejects.toMatchObject({ code })
      expect(fake.closes).toBe(1)
    },
  )

  it('keeps its browser open after any other failure', async () => {
    const fake = fakeSession()
    const work = browserOn(fake.session).use(() => Promise.reject(new ToolError('not-in-basket', 'not there')))
    await expect(work).rejects.toMatchObject({ code: 'not-in-basket' })
    expect(fake.closes).toBe(0)
  })

  it('keeps its browser open when the work succeeds', async () => {
    const fake = fakeSession()
    expect(await browserOn(fake.session).use(() => Promise.resolve('done'))).toBe('done')
    expect(fake.closes).toBe(0)
  })
})
