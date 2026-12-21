import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { listGiftOptions } from '../checkout/list-gift-options.js'
import { READS_AMAZON } from './annotations.js'
import type { Guard } from './guard.js'
import { jsonResult } from './tool-result.js'
import { whereGiftOptionsShow } from './where-gift-options-show.js'

const description =
  'Read the gift options for each item in the basket: whether it is a gift, its message and its wrap. ' +
  'Amazon keeps these in one checkout, which the open-checkout-window tool opens for the account holder to pay from. ' +
  'This opens the gift options step of checkout to read it and goes no further.'

export function registerGetGiftOptions(server: McpServer, guard: Guard): void {
  const run = guard(async (_: unknown, site) => {
    const { items, checkout } = await site.browser.use(tab => listGiftOptions(tab, site))
    return jsonResult({ items, checkout, whereToSeeThem: whereGiftOptionsShow(checkout) })
  })
  server.registerTool('get-gift-options', { title: 'Read gift options', description, annotations: READS_AMAZON }, run)
}
