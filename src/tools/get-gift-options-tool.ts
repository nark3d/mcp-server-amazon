import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { listGiftOptions } from '../checkout/list-gift-options.js'
import { READS_AMAZON } from './annotations.js'
import type { Guard } from './guard.js'
import { jsonResult } from './tool-result.js'
import { WHERE_GIFT_OPTIONS_SHOW } from './where-gift-options-show.js'

const description =
  'Read the gift options Amazon holds for each item in the basket: whether it is a gift, its message and its wrap. ' +
  'This opens the gift options step of checkout to read it and goes no further.'

export function registerGetGiftOptions(server: McpServer, guard: Guard): void {
  const run = guard(async (_: unknown, site) => {
    const items = await site.browser.use(tab => listGiftOptions(tab, site))
    return jsonResult({ items, whereToSeeThem: WHERE_GIFT_OPTIONS_SHOW })
  })
  server.registerTool('get-gift-options', { title: 'Read gift options', description, annotations: READS_AMAZON }, run)
}
