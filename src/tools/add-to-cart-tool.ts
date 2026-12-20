import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { addToCart } from '../cart.js'
import { asinInput } from './asin-input.js'
import type { Guard } from './guard.js'
import { errorResult, textResult } from './tool-result.js'

const description =
  'Add a product to the Amazon basket by its ASIN. Always ask the user to confirm before running this tool.'

export function registerAddToCart(server: McpServer, guard: Guard): void {
  const run = guard(async ({ asin }: { asin: string }, site) => {
    const outcome = await addToCart(asin, site.origin)
    return outcome.success ? textResult(outcome.message) : errorResult('failed', outcome.message)
  })
  server.registerTool('add-to-cart', { description, inputSchema: { asin: asinInput } }, run)
}
