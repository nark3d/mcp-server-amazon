import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { getProductDetails } from '../products.js'
import { asinInput } from './asin-input.js'
import type { Guard } from './guard.js'
import { jsonResult } from './tool-result.js'

const description =
  'Get the details of one product by its ASIN. ' +
  'Always give the product link when a product is mentioned in the response.'

export function registerGetProductDetails(server: McpServer, guard: Guard): void {
  const run = guard(async ({ asin }: { asin: string }, site) => {
    const details = await getProductDetails(asin, site.origin)
    return jsonResult(details.data)
  })
  server.registerTool('get-product-details', { description, inputSchema: { asin: asinInput } }, run)
}
