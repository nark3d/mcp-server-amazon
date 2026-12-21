import type { Browser } from 'puppeteer'

const GRACE_MS = 1500

function gone(browser: Browser): Promise<void> {
  const child = browser.process()
  if (child === null || child.exitCode !== null) return Promise.resolve()
  return new Promise(resolve => {
    child.once('exit', () => {
      resolve()
    })
  })
}

export async function closeFirmly(browser: Browser, graceMs: number = GRACE_MS): Promise<void> {
  const hasGone = gone(browser)
  const kill = setTimeout(() => browser.process()?.kill(), graceMs)
  await browser.close().catch(() => undefined)
  await hasGone
  clearTimeout(kill)
}
