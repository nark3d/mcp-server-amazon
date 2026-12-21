import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { checkoutLink } from '../checkout/open-gift-options.js'
import { setGiftOptions } from '../checkout/set-gift-options.js'
import { asinArgument, parseAsin } from '../domain/asin.js'
import { giftMessageArgument, parseGiftMessage } from '../domain/gift-message.js'
import type { GiftOptions, GiftWrap } from '../domain/gift-options.js'
import { isKnownPrice } from '../domain/money.js'
import { CHANGES_THE_BASKET } from './annotations.js'
import type { Guard } from './guard.js'
import { textResult } from './tool-result.js'
import { whereGiftOptionsShow } from './where-gift-options-show.js'

const description =
  'Set the gift message and gift wrap for one item in the Amazon basket, save them and stop. ' +
  'The item is marked as a gift if it is not already. The message is saved exactly as given. ' +
  'Amazon keeps it only in the checkout it was saved in, and the open-checkout-window tool opens that checkout for the account holder to pay from. ' +
  'Finish the basket first and set gift options last. ' +
  'This goes one step into checkout and never pays. Always ask the user to confirm before running this tool.'

const inputSchema = {
  asin: asinArgument,
  message: giftMessageArgument,
  wrap: z.boolean().describe('true to add gift wrap, which Amazon charges for. false for none.'),
}

interface Given {
  readonly asin: unknown
  readonly message: unknown
  readonly wrap: boolean
}

function priceOf(wrap: Extract<GiftWrap, { available: true }>): string {
  return isKnownPrice(wrap.price) ? `${wrap.price.amount.toFixed(2)} ${wrap.price.currency}` : 'price not shown'
}

function describeWrap(wrap: GiftWrap): string {
  if (!wrap.available) return 'Gift wrap is not available for this item.'
  return wrap.chosen ? `Gift wrap chosen: ${wrap.label}, ${priceOf(wrap)}.` : 'No gift wrap.'
}

function describeSaved(asin: string, saved: GiftOptions): string {
  return `Gift message saved for ${asin}: "${String(saved.message)}". ${describeWrap(saved.wrap)}`
}

export function registerSetGiftOptions(server: McpServer, guard: Guard): void {
  const run = guard(async ({ asin, message, wrap }: Given, site) => {
    const request = { asin: parseAsin(asin), message: parseGiftMessage(message), wrap }
    const saved = await site.browser.use(tab => setGiftOptions(tab, site, request))
    return textResult(`${describeSaved(request.asin, saved)} ${whereGiftOptionsShow(checkoutLink(site))}`)
  })
  const about = { title: 'Set gift message and wrap', description, annotations: CHANGES_THE_BASKET, inputSchema }
  server.registerTool('set-gift-options', about, run)
}
