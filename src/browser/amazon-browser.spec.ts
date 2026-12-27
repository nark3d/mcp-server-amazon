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

const manners = { pacer: new Pacer({ minGapMs: 0, maxPagesPerHour: 10 }), retryPauses: [], keepPage: (): void => undefined }
const signedOut = (): ToolError => new ToolError('signed-out', 'Amazon is asking for a sign-in.')

function browserOn(session: BrowserSession, isRenewed = false): AmazonBrowser {
  return new AmazonBrowser(session, manners, () => Promise.resolve(isRenewed))
}

function refusedThenLetIn(): () => Promise<string> {
  const answers = [(): Promise<string> => Promise.reject(signedOut())]
  return () => (answers.shift() ?? ((): Promise<string> => Promise.resolve('orders')))()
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

  it('does the work again once a window of its own has shown the account', async () => {
    const fake = fakeSession()
    expect(await browserOn(fake.session, true).use(refusedThenLetIn())).toBe('orders')
  })

  it('looks in a window of its own only after its headless browser has let the profile go', async () => {
    const fake = fakeSession()
    const closesWhenLooking: number[] = []
    const renew = (): Promise<boolean> => Promise.resolve(closesWhenLooking.push(fake.closes) > 0)
    await new AmazonBrowser(fake.session, manners, renew).use(refusedThenLetIn())
    expect(closesWhenLooking).toEqual([1])
  })

  it('says only the account holder can sign in when its own window is asked to sign in too', async () => {
    const work = browserOn(fakeSession().session).use(() => Promise.reject(signedOut()))
    await expect(work).rejects.toThrow(/could not get the account shown in a window of its own.*Run the login command/)
  })

  it('says the session is good when a window shows the account yet the page is still refused', async () => {
    const work = browserOn(fakeSession().session, true).use(() => Promise.reject(signedOut()))
    await expect(work).rejects.toThrow(/shows the account in a window.*the login command is not needed/)
  })

  it('still reports signed-out when the page is refused after the window showed the account', async () => {
    const work = browserOn(fakeSession().session, true).use(() => Promise.reject(signedOut()))
    await expect(work).rejects.toMatchObject({ code: 'signed-out' })
  })

  it('does the work twice at most', async () => {
    const attempts: ToolError[] = []
    const work = (): Promise<never> => {
      attempts.push(signedOut())
      return Promise.reject(signedOut())
    }
    await browserOn(fakeSession().session, true).use(work).catch(() => undefined)
    expect(attempts).toHaveLength(2)
  })

  it('opens no window of its own for a robot check', async () => {
    const looks: number[] = []
    const renew = (): Promise<boolean> => Promise.resolve(looks.push(1) > 0)
    const robot = new ToolError('robot-check', 'Amazon answered with a robot check.')
    await new AmazonBrowser(fakeSession().session, manners, renew).use(() => Promise.reject(robot)).catch(() => undefined)
    expect(looks).toHaveLength(0)
  })

  it('passes on what goes wrong the second time when it is not a sign-in', async () => {
    const answers = [signedOut(), new ToolError('page-changed', 'The page changed.')]
    const work = browserOn(fakeSession().session, true).use(() => Promise.reject(answers.shift() ?? signedOut()))
    await expect(work).rejects.toMatchObject({ code: 'page-changed' })
  })
})
