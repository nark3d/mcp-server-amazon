import type { ElementHandle, Page } from 'puppeteer'

export type PageOnDisplay = Pick<Page, '$$' | 'waitForFunction'>

function isAnyShown(selector: string): boolean {
  return [...document.querySelectorAll(selector)].some(element => element.checkVisibility({ visibilityProperty: true }))
}

export async function waitUntilShown(page: PageOnDisplay, selector: string, timeout: number): Promise<void> {
  await page.waitForFunction(isAnyShown, { timeout, polling: 100 }, selector).catch(() => undefined)
}

export async function firstShown(page: PageOnDisplay, selector: string): Promise<ElementHandle | undefined> {
  for (const handle of await page.$$(selector)) {
    if (await handle.isVisible()) return handle
  }
  return undefined
}
