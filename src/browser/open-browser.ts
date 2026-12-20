import { mkdirSync } from 'node:fs'
import puppeteer, { type Browser } from 'puppeteer'
import { launchOptions, type WindowMode } from './launch-options.js'
import { acquireProfileLock } from './profile-lock.js'

const OWNER_ONLY = 0o700

export async function openBrowser(profileDir: string, mode: WindowMode): Promise<Browser> {
  const lock = acquireProfileLock(profileDir)
  try {
    mkdirSync(profileDir, { recursive: true, mode: OWNER_ONLY })
    const browser = await puppeteer.launch(launchOptions(profileDir, mode))
    browser.once('disconnected', () => {
      lock.release()
    })
    return browser
  } catch (error) {
    lock.release()
    throw error
  }
}
