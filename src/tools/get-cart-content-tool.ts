import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { readBasket } from '../basket/read-basket.js'
import { READS_AMAZON } from './annotations.js'
import type { Guard } from './guard.js'
import { jsonResult, textResult } from './tool-result.js'

const description =
  'Get what is in the Amazon basket. Always give the product link when a product is mentioned in the response.'

export function registerGetCartContent(server: McpServer, guard: Guard): void {
  const run = guard(async (_: unknown, site) => {
    const basket = await site.browser.use(tab => readBasket(tab, site))
    return basket.isEmpty ? textResult('The Amazon basket is empty.') : jsonResult(basket)
  })
  server.registerTool('get-cart-content', { title: 'Read the basket', description, annotations: READS_AMAZON }, run)
}
