import { mkdirSync } from 'node:fs'
import puppeteer, { type Browser } from 'puppeteer'
import { launchOptions, type WindowMode } from './launch-options.js'
import { waitForProfileLock, type ProfileLock } from './profile-lock.js'
import { profileWaitMs } from './session-settings.js'

const OWNER_ONLY = 0o700

function releaseWhenTheBrowserHasGone(browser: Browser, lock: ProfileLock): void {
  const child = browser.process()
  const release = (): void => {
    lock.release()
  }
  if (child === null || child.exitCode !== null) browser.once('disconnected', release)
  else child.once('exit', release)
}

export async function openBrowser(profileDir: string, mode: WindowMode): Promise<Browser> {
  const lock = await waitForProfileLock(profileDir, profileWaitMs(process.env, mode))
  try {
    mkdirSync(profileDir, { recursive: true, mode: OWNER_ONLY })
    const browser = await puppeteer.launch(launchOptions(profileDir, mode))
    releaseWhenTheBrowserHasGone(browser, lock)
    return browser
  } catch (error) {
    lock.release()
    throw error
  }
}
