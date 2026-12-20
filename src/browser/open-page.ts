import type { HTTPResponse, Page } from 'puppeteer'
import { pageKind } from '../pages/page-kind.js'
import { retryAfterMs } from '../pacing/retry-after.js'
import { ToolError } from '../tools/tool-error.js'
import { Unavailable } from './unavailable.js'
import { refuseUnusable } from './visit.js'

const NOT_FOUND = 404
const TOO_MANY_REQUESTS = 429
const SERVER_ERROR = 500

function isTransient(status: number): boolean {
  return status === TOO_MANY_REQUESTS || status >= SERVER_ERROR
}

function refuseBadStatus(response: HTTPResponse): void {
  const status = response.status()
  if (status === NOT_FOUND) throw new ToolError('not-found', 'Amazon has no page at that address.')
  if (isTransient(status)) throw new Unavailable(retryAfterMs(response.headers()['retry-after'], Date.now()))
}

async function load(page: Page, url: string): Promise<HTTPResponse> {
  const response = await page.goto(url, { waitUntil: 'domcontentloaded' }).catch(() => null)
  if (response === null) throw new Unavailable()
  return response
}

export async function openPage(page: Page, url: string): Promise<void> {
  const response = await load(page, url)
  refuseUnusable(pageKind(await page.content()))
  refuseBadStatus(response)
}
