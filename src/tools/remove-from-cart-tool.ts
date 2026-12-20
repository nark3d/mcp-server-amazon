import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { removeFromCart } from '../cart.js'
import { asinInput } from './asin-input.js'
import type { Guard } from './guard.js'
import { errorResult, textResult } from './tool-result.js'

const description =
  'Remove one item from the Amazon basket by its ASIN and leave everything else alone. ' +
  'Always ask the user to confirm before running this tool.'

export function registerRemoveFromCart(server: McpServer, guard: Guard): void {
  const run = guard(async ({ asin }: { asin: string }, site) => {
    const outcome = await removeFromCart(asin, site.origin)
    return outcome.success ? textResult(outcome.message) : errorResult('failed', outcome.message)
  })
  server.registerTool('remove-from-cart', { description, inputSchema: { asin: asinInput } }, run)
}
