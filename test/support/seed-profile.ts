import puppeteer from 'puppeteer'
import { openBrowser } from '../../src/browser/open-browser.js'

export async function signInToFake(profileDir: string, origin: string): Promise<void> {
  const browser = await openBrowser(profileDir, 'headless')
  try {
    const page = await browser.newPage()
    await page.goto(`${origin}/ap/signin`)
    await Promise.all([page.waitForNavigation(), page.click('#fake-sign-in')])
  } finally {
    await browser.close()
  }
}

export async function untouchedUserAgent(): Promise<string> {
  const browser = await puppeteer.launch({ headless: true, pipe: true })
  try {
    return await browser.userAgent()
  } finally {
    await browser.close()
  }
}
