import type { ElementHandle, Page } from 'puppeteer'
import type { Asin } from '../domain/asin.js'
import { ToolError } from '../tools/tool-error.js'
import { ACTIVE_BASKET_SCOPES } from './action-selectors.js'
import { firstMatch } from './first-match.js'

export function rowSelectors(asin: Asin): string[] {
  return ACTIVE_BASKET_SCOPES.map(scope => `${scope} [data-asin="${asin}"]`)
}

export function basketPageChanged(what: string): ToolError {
  return new ToolError('page-changed', `The basket page has no ${what} the server knows.`)
}

export async function basketRow(page: Page, asin: Asin): Promise<ElementHandle> {
  const row = await firstMatch(page, rowSelectors(asin))
  if (row === undefined) throw basketPageChanged('row for that item')
  return row
}
