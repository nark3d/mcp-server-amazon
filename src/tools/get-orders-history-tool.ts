import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { getOrdersHistory } from '../orders.js'
import type { Guard } from './guard.js'
import { jsonResult, textResult } from './tool-result.js'

const description = "Get the user's recent Amazon orders."

export function registerGetOrdersHistory(server: McpServer, guard: Guard): void {
  const run = guard(async (_: unknown, site) => {
    const orders = await getOrdersHistory(site.origin)
    return orders.length === 0 ? textResult('No orders found.') : jsonResult(orders)
  })
  server.registerTool('get-orders-history', { description }, run)
}
