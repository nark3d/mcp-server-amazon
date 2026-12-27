import type { Page } from 'puppeteer'
import { describe, expect, it } from 'vitest'
import { Pacer } from '../pacing/pacer.js'
import { Tab } from './tab.js'

const ORDERS = 'https://www.amazon.co.uk/gp/css/order-history'
const SIGN_IN = 'https://www.amazon.co.uk/ap/signin?openid.return_to=orders'
const SIGN_IN_FORM = '<form name="signIn"><input id="ap_password"></form>'
const ORDERS_PAGE = '<div class="your-orders-content-container"></div>'

interface Kept {
  readonly url: string
  readonly html: string
}

function pageThatEndsOn(url: string, html: string): Page {
  const response = { status: (): number => 200, headers: (): Record<string, string> => ({}) }
  return {
    goto: () => Promise.resolve(response),
    content: () => Promise.resolve(html),
    url: () => url,
    waitForSelector: () => Promise.resolve(null),
  } as unknown as Page
}

function tabOn(page: Page): { tab: Tab; kept: Kept[] } {
  const kept: Kept[] = []
  const keepPage = (url: string, html: string): void => void kept.push({ url, html })
  return { tab: new Tab(page, { pacer: new Pacer({ minGapMs: 0, maxPagesPerHour: 10 }), retryPauses: [], keepPage }), kept }
}

describe('Tab', () => {
  it('keeps the page Amazon answered with when it asks for a sign-in, under the address it ended on', async () => {
    const { tab, kept } = tabOn(pageThatEndsOn(SIGN_IN, SIGN_IN_FORM))
    await tab.read(ORDERS, 'div').catch(() => undefined)
    expect(kept).toEqual([{ url: SIGN_IN, html: SIGN_IN_FORM }])
  })

  it('still refuses the page it kept', async () => {
    const { tab } = tabOn(pageThatEndsOn(SIGN_IN, SIGN_IN_FORM))
    await expect(tab.read(ORDERS, 'div')).rejects.toMatchObject({ code: 'signed-out' })
  })

  it('keeps a page it could read once, under the address asked for', async () => {
    const { tab, kept } = tabOn(pageThatEndsOn(ORDERS, ORDERS_PAGE))
    await tab.read(ORDERS, 'div')
    expect(kept).toEqual([{ url: ORDERS, html: ORDERS_PAGE }])
  })
})
