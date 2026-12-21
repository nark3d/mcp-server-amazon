import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { setDeliveryAddress } from '../checkout/set-delivery-address.js'
import { asinArgument, parseAsin } from '../domain/asin.js'
import { CHANGES_THE_BASKET } from './annotations.js'
import type { Guard } from './guard.js'
import { textResult } from './tool-result.js'

const description =
  'Choose which saved address one item in the Amazon basket is delivered to, save it and stop. ' +
  'The address is one already in the Amazon address book, named by words from it such as the name and the postcode. ' +
  'The server types no address. Amazon keeps the choice only in the checkout it was saved in, the same one that holds ' +
  'the gift options, and open-checkout-window opens that checkout for the account holder to pay from. ' +
  'Finish the basket first. This goes into checkout as far as the delivery addresses and never pays. ' +
  'Always ask the user to confirm before running this tool.'

const inputSchema = {
  asin: asinArgument,
  address: z.string().min(1).max(200).describe('Words from the saved address to use, for example "Sam Sender HT1 1AA".'),
}

interface Given {
  readonly asin: unknown
  readonly address: string
}

export function registerSetDeliveryAddress(server: McpServer, guard: Guard): void {
  const run = guard(async ({ asin, address }: Given, site) => {
    const request = { asin: parseAsin(asin), address }
    const kept = await site.browser.use(tab => setDeliveryAddress(tab, site, request))
    return textResult(`${request.asin} will be delivered to: ${kept}. The choice is saved in the checkout that open-checkout-window opens.`)
  })
  const about = { title: 'Set delivery address', description, annotations: CHANGES_THE_BASKET, inputSchema }
  server.registerTool('set-delivery-address', about, run)
}
