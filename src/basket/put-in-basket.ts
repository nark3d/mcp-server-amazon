import type { ElementHandle, Page } from 'puppeteer'
import { firstShown } from '../browser/shown.js'
import type { Tab } from '../browser/tab.js'
import { isQuantity } from '../domain/quantity.js'
import { OUT_OF_STOCK_MARKER } from '../pages/product-selectors.js'
import { ToolError } from '../tools/tool-error.js'
import {
  ADD_BUTTONS,
  ADDED_MARKERS,
  NO_COVER,
  ONE_TIME_PURCHASE,
  QUANTITY_OPTIONS,
  QUANTITY_SELECT,
} from './action-selectors.js'
import { firstMatch } from './first-match.js'

async function clickIfThere(page: Page, selector: string): Promise<void> {
  const handle = await page.$(selector)
  await handle?.click().catch(() => undefined)
}

function pressed(element: Element): void {
  const button = element.querySelector('input') ?? element
  ;(button as HTMLElement).click()
}

async function whyThereIsNoButton(page: Page): Promise<ToolError> {
  const outOfStock = await page.$(OUT_OF_STOCK_MARKER)
  return outOfStock === null
    ? new ToolError('page-changed', 'The product page has no add to basket button the server knows.')
    : new ToolError('unavailable', 'The product is currently unavailable, so it was not added.')
}

async function addButton(page: Page): Promise<ElementHandle> {
  const button = await firstMatch(page, ADD_BUTTONS)
  if (button === undefined) throw await whyThereIsNoButton(page)
  return button
}

async function chooseQuantity(page: Page, wanted: number): Promise<void> {
  const values = await page.$$eval(QUANTITY_OPTIONS, options => options.map(option => option.getAttribute('value')))
  const allowed = values.map(Number).filter(value => isQuantity(value) && value <= wanted)
  if (allowed.length > 0) await page.select(QUANTITY_SELECT, String(Math.max(...allowed)))
}

async function declineCover(tab: Tab): Promise<void> {
  await tab.settleShown(`${NO_COVER}, ${ADDED_MARKERS}`)
  const decline = await firstShown(tab.page, NO_COVER)
  if (decline === undefined) return
  await decline.evaluate(pressed)
  await tab.settleShown(ADDED_MARKERS)
}

export async function putInBasket(tab: Tab, quantity: number): Promise<void> {
  const button = await addButton(tab.page)
  await clickIfThere(tab.page, ONE_TIME_PURCHASE)
  await chooseQuantity(tab.page, quantity)
  await button.click()
  await declineCover(tab)
  await tab.keep()
}
