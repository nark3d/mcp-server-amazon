import type { CDPSession, Page } from 'puppeteer'
import { blockedUrlPatterns, type CheckoutAccess } from './blocked-urls.js'

function failEveryPausedRequest(client: CDPSession): void {
  client.on('Fetch.requestPaused', ({ requestId, request }) => {
    console.error(`[WARN] Stopped a request to checkout: ${new URL(request.url).pathname}`)
    void client.send('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' }).catch(() => undefined)
  })
}

export async function blockCheckout(page: Page, access: CheckoutAccess): Promise<void> {
  const client = await page.createCDPSession()
  failEveryPausedRequest(client)
  const patterns = blockedUrlPatterns(access).map(urlPattern => ({ urlPattern }))
  await client.send('Fetch.enable', { patterns })
}
