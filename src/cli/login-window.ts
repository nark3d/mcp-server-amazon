import type { Browser, Page, Target } from 'puppeteer'
import { identify } from '../browser/user-agent.js'
import { pageKind } from '../pages/page-kind.js'
import type { LoginWindow } from './wait-for-sign-in.js'

const PAGE_THAT_NEEDS_AN_ACCOUNT = '/gp/css/order-history'

function showsAccount(page: Page): Promise<boolean> {
  return page.content().then(
    html => pageKind(html) === 'signed-in',
    () => false,
  )
}

async function anyPageShowsAccount(browser: Browser): Promise<boolean> {
  const pages = await browser.pages()
  return (await Promise.all(pages.map(showsAccount))).includes(true)
}

async function identifyTab(target: Target, browser: Browser): Promise<void> {
  const page = await target.page()
  if (page !== null) await identify(page, browser)
}

export async function openSignInPage(browser: Browser, origin: string): Promise<void> {
  browser.on('targetcreated', target => {
    identifyTab(target, browser).catch(() => undefined)
  })
  const page = await browser.newPage()
  await identify(page, browser)
  await page.goto(`${origin}${PAGE_THAT_NEEDS_AN_ACCOUNT}`, { waitUntil: 'domcontentloaded' })
}

export function loginWindow(browser: Browser): LoginWindow {
  return {
    isOpen: () => browser.connected,
    showsAccount: () => anyPageShowsAccount(browser).catch(() => false),
  }
}
