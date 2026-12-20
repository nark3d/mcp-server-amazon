import { closeFirmly } from '../browser/close-firmly.js'
import { openBrowser } from '../browser/open-browser.js'
import type { OpenBrowser } from '../browser/session.js'
import { loginWindow, openSignInPage } from './login-window.js'
import { waitForSignIn, type LoginOutcome, type Patience } from './wait-for-sign-in.js'

export const LOGIN_PATIENCE: Patience = { timeoutMs: 15 * 60 * 1000, pollMs: 1000 }

const TIME_TO_SAVE_THE_SESSION_MS = 10_000

export interface LoginSite {
  readonly origin: string
  readonly profileDir: string
  readonly patience?: Patience
}

export async function signIn(site: LoginSite, open: OpenBrowser = openBrowser): Promise<LoginOutcome> {
  const browser = await open(site.profileDir, 'visible')
  try {
    await openSignInPage(browser, site.origin)
    return await waitForSignIn(loginWindow(browser), site.patience ?? LOGIN_PATIENCE)
  } finally {
    await closeFirmly(browser, TIME_TO_SAVE_THE_SESSION_MS)
  }
}
