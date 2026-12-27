import type { Browser } from 'puppeteer'
import { loginWindow, openSignInPage } from '../cli/login-window.js'
import { waitForSignIn, type Patience } from '../cli/wait-for-sign-in.js'

export type RenewSession = () => Promise<boolean>

export interface Renewal {
  readonly origin: string
  readonly patience: Patience
}

export interface WindowOpener {
  inWindow<T>(look: (browser: Browser) => Promise<T>): Promise<T>
}

const LOOKING = '[INFO] Amazon asked the headless browser to sign in. Looking in a window of the server on the same profile.'
const RENEWED = '[INFO] The window showed the account, so the session is good. Doing the work again.'
const NOT_RENEWED = '[WARN] The window did not show the account.'

async function showsAccount(browser: Browser, renewal: Renewal): Promise<boolean> {
  await openSignInPage(browser, renewal.origin)
  return (await waitForSignIn(loginWindow(browser), renewal.patience)) === 'signed-in'
}

function said(isRenewed: boolean): boolean {
  console.error(isRenewed ? RENEWED : NOT_RENEWED)
  return isRenewed
}

function couldNotLook(error: unknown): boolean {
  console.error(`[WARN] The window could not be used: ${error instanceof Error ? error.message : String(error)}`)
  return false
}

export function sessionRenewer(session: WindowOpener, renewal: Renewal): RenewSession {
  return () => {
    console.error(LOOKING)
    return session.inWindow(browser => showsAccount(browser, renewal)).then(said, couldNotLook)
  }
}
