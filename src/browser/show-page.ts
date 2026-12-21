import type { Browser } from 'puppeteer'
import { identify } from './user-agent.js'

export async function showPage(browser: Browser, url: string): Promise<string> {
  const page = await browser.newPage()
  await identify(page, browser)
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  return page.url()
}
