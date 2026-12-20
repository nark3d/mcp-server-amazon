import type { Browser, Page } from 'puppeteer'

const AGENT_TOKEN = 'Agent/mcp-server-amazon'

export function identifiedUserAgent(realUserAgent: string): string {
  return `${realUserAgent} ${AGENT_TOKEN}`
}

export async function identify(page: Page, browser: Browser): Promise<void> {
  await page.setUserAgent(identifiedUserAgent(await browser.userAgent()))
}
