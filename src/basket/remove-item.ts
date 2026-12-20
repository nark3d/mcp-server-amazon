import type { ElementHandle, Page } from 'puppeteer'
import type { Tab } from '../browser/tab.js'
import type { Asin } from '../domain/asin.js'
import type { Basket } from '../domain/basket.js'
import type { Site } from '../tools/site.js'
import { ToolError } from '../tools/tool-error.js'
import { DELETE_BUTTONS } from './action-selectors.js'
import { basketPageChanged, basketRow, rowSelectors } from './basket-row.js'
import { firstMatch } from './first-match.js'
import { quantityOf, readBasket } from './read-basket.js'

const ROW_GONE_MS = 10_000

async function deleteButton(page: Page, asin: Asin): Promise<ElementHandle> {
  const row = await basketRow(page, asin)
  const button = await firstMatch(row, DELETE_BUTTONS)
  if (button === undefined) throw basketPageChanged('delete button')
  return button
}

async function rowIsGone(page: Page, asin: Asin): Promise<void> {
  const selector = rowSelectors(asin).join(', ')
  const isGone = (rows: string): boolean => document.querySelector(rows) === null
  await page.waitForFunction(isGone, { timeout: ROW_GONE_MS }, selector).catch(() => undefined)
}

export async function removeItem(tab: Tab, site: Site, asin: Asin): Promise<Basket> {
  const before = await readBasket(tab, site)
  if (quantityOf(before, asin) === 0) throw new ToolError('not-in-basket', `${asin} is not in the basket.`)
  await (await deleteButton(tab.page, asin)).click()
  await rowIsGone(tab.page, asin)
  const after = await readBasket(tab, site)
  if (quantityOf(after, asin) > 0) throw new ToolError('not-verified', `${asin} is still in the basket.`)
  return after
}
