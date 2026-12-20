import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { logged } from '../pages/logged.js'
import { extractOrders } from '../pages/orders-extract.js'
import { orderCards, ORDERS_CONTAINER } from '../pages/orders-selectors.js'
import { READS_AMAZON } from './annotations.js'
import type { Guard } from './guard.js'
import { jsonResult, textResult } from './tool-result.js'

const ORDERS_READY = [...orderCards.selectors, ORDERS_CONTAINER].join(', ')

const description = "Get the user's recent Amazon orders."

export function registerGetOrdersHistory(server: McpServer, guard: Guard): void {
  const run = guard(async (_: unknown, site) => {
    const html = await site.browser.read(`${site.origin}/gp/css/order-history`, ORDERS_READY)
    const { includeDeliveryAddress } = site.config.orders
    const orders = logged(extractOrders(html, { includeDeliveryAddress, currency: site.marketplace.currency }))
    return orders.length === 0 ? textResult('No orders were found.') : jsonResult(orders)
  })
  server.registerTool('get-orders-history', { title: 'Order history', description, annotations: READS_AMAZON }, run)
}
