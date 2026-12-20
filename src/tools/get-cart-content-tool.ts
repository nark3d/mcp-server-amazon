import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { getCartContent } from '../cart.js'
import type { Guard } from './guard.js'
import { jsonResult, textResult } from './tool-result.js'

const description =
  'Get what is in the Amazon basket. ' + 'Always give the product link when a product is mentioned in the response.'

export function registerGetCartContent(server: McpServer, guard: Guard): void {
  const run = guard(async (_: unknown, site) => {
    const basket = await getCartContent(site.origin)
    return basket.isEmpty ? textResult('Your Amazon cart is empty.') : jsonResult(basket)
  })
  server.registerTool('get-cart-content', { description }, run)
}
