import type { CDPSession, Page } from 'puppeteer'
import { CheckoutGate } from './checkout-gate.js'
import { CHECKOUT_AREA } from './checkout-rules.js'

const gates = new WeakMap<Page, CheckoutGate>()

interface Paused {
  readonly requestId: string
  readonly request: { readonly url: string }
}

function answer(client: CDPSession, gate: CheckoutGate, { requestId, request }: Paused): void {
  if (gate.lets(request.url)) return void client.send('Fetch.continueRequest', { requestId }).catch(() => undefined)
  console.error(`[WARN] Stopped a request to checkout: ${new URL(request.url).pathname}`)
  void client.send('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' }).catch(() => undefined)
}

export async function blockCheckout(page: Page): Promise<void> {
  const client = await page.createCDPSession()
  const gate = new CheckoutGate()
  gates.set(page, gate)
  client.on('Fetch.requestPaused', paused => {
    answer(client, gate, paused)
  })
  await client.send('Fetch.enable', { patterns: CHECKOUT_AREA.map(urlPattern => ({ urlPattern })) })
}

export function gateOf(page: Page): CheckoutGate {
  const gate = gates.get(page)
  if (gate === undefined) throw new Error('This page was opened without the checkout gate.')
  return gate
}
