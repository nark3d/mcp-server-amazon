import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { listDeliveryAddresses } from '../checkout/list-delivery-addresses.js'
import { READS_AMAZON } from './annotations.js'
import type { Guard } from './guard.js'
import { jsonResult } from './tool-result.js'

const description =
  'Read the address each item in the basket will be delivered to, and the addresses saved in the Amazon address book. ' +
  'Amazon keeps these choices in one checkout, the same one that holds the gift options. ' +
  'This opens the page of checkout that sends items to more than one address, reads it and goes no further.'

const HOW_TO_CHANGE =
  'set-delivery-address sends one item to one of the saved addresses. An address that is not saved has to be added ' +
  "to the address book by the account holder first. The account holder pays from the server's own checkout, " +
  'which open-checkout-window opens.'

export function registerGetDeliveryAddresses(server: McpServer, guard: Guard): void {
  const run = guard(async (_: unknown, site) => {
    const found = await site.browser.use(tab => listDeliveryAddresses(tab, site))
    return jsonResult({ ...found, howToChange: HOW_TO_CHANGE })
  })
  const about = { title: 'Read delivery addresses', description, annotations: READS_AMAZON }
  server.registerTool('get-delivery-addresses', about, run)
}
