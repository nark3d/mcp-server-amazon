import { homedir } from 'node:os'
import type { Page } from 'puppeteer'
import { sessionSettings } from './session-settings.js'
import { BrowserSession } from './session.js'

let session: BrowserSession | undefined

export function sharedSession(): BrowserSession {
  session ??= new BrowserSession(sessionSettings(process.env, homedir()))
  return session
}

export function withPage<T>(use: (page: Page) => Promise<T>): Promise<T> {
  return sharedSession().withPage(use)
}
