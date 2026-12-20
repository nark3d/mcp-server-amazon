import type { Browser } from 'puppeteer'

const GRACE_MS = 1500

export async function closeFirmly(browser: Browser, graceMs: number = GRACE_MS): Promise<void> {
  const kill = setTimeout(() => browser.process()?.kill(), graceMs)
  await browser.close().catch(() => undefined)
  clearTimeout(kill)
}
