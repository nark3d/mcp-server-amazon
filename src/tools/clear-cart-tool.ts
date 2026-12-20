import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { clearBasket } from '../basket/clear-basket.js'
import { REMOVES_FROM_THE_BASKET } from './annotations.js'
import type { Guard } from './guard.js'
import { jsonResult } from './tool-result.js'

const description =
  'Remove every item from the Amazon basket, including items the user added themselves. ' +
  'Saved-for-later items are left alone. Always ask the user to confirm before running this tool.'

export function registerClearCart(server: McpServer, guard: Guard): void {
  const run = guard(async (_: unknown, site) => {
    const removed = await site.browser.use(tab => clearBasket(tab, site))
    return jsonResult({ basketIsEmpty: true, removed })
  })
  server.registerTool('clear-cart', { title: 'Empty the basket', description, annotations: REMOVES_FROM_THE_BASKET }, run)
}
