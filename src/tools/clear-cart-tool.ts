import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { clearCart } from '../cart.js'
import type { Guard } from './guard.js'
import { textResult } from './tool-result.js'

const description =
  'Remove every item from the Amazon basket, including items the user added themselves. ' +
  'Always ask the user to confirm before running this tool.'

export function registerClearCart(server: McpServer, guard: Guard): void {
  const run = guard(async (_: unknown, site) => {
    const outcome = await clearCart(site.origin)
    return textResult(outcome.message)
  })
  server.registerTool('clear-cart', { description }, run)
}
