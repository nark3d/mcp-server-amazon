import type { Site } from '../tools/site.js'
import { ToolError } from '../tools/tool-error.js'
import { giftOptionsUrl, isStillWith } from './checkout-rules.js'

const NOTHING_KEPT = 'No checkout holds gift options yet. Set the gift options first, then open the checkout window.'
const LAPSED =
  'The checkout that held the gift options has lapsed, so the window was closed. ' +
  'Set the gift options again, then open the checkout window.'

async function forget(site: Site): Promise<never> {
  site.checkout.purchase = undefined
  await site.browser.close()
  throw new ToolError('checkout-stop', LAPSED)
}

export async function showCheckout(site: Site): Promise<string> {
  const { purchase } = site.checkout
  if (purchase === undefined) throw new ToolError('no-checkout', NOTHING_KEPT)
  const link = giftOptionsUrl(site.origin, purchase)
  if (!isStillWith(await site.browser.show(link), purchase)) await forget(site)
  return link
}
