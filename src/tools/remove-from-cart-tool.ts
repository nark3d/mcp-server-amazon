import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { removeItem } from '../basket/remove-item.js'
import { asinArgument, parseAsin } from '../domain/asin.js'
import { REMOVES_FROM_THE_BASKET } from './annotations.js'
import type { Guard } from './guard.js'
import { jsonResult } from './tool-result.js'

const description =
  'Remove one item from the Amazon basket by its ASIN and leave everything else alone. ' +
  'The reply is the basket afterwards. Always ask the user to confirm before running this tool.'

export function registerRemoveFromCart(server: McpServer, guard: Guard): void {
  const run = guard(async (asked: { asin: string }, site) => {
    const asin = parseAsin(asked.asin)
    const basket = await site.browser.use(tab => removeItem(tab, site, asin))
    return jsonResult({ removed: asin, basket })
  })
  server.registerTool('remove-from-cart', { title: 'Remove from the basket', description, annotations: REMOVES_FROM_THE_BASKET, inputSchema: { asin: asinArgument } }, run)
}
