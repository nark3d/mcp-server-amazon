import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { searchProducts } from '../products.js'
import type { Guard } from './guard.js'
import { jsonResult, textResult } from './tool-result.js'

const description =
  'Search for products on Amazon. Returns the products that match the search term. ' +
  'Always give the product link when a product is mentioned in the response.'

const inputSchema = {
  searchTerm: z
    .string()
    .min(1, { message: 'Search term cannot be empty.' })
    .describe('What to search for, for example "usb c cable".'),
}

export function registerSearchProducts(server: McpServer, guard: Guard): void {
  const run = guard(async ({ searchTerm }: { searchTerm: string }, site) => {
    const products = await searchProducts(searchTerm, site.origin)
    if (products.length === 0) return textResult(`No products found for search term "${searchTerm}".`)
    return jsonResult(products)
  })
  server.registerTool('search-products', { description, inputSchema }, run)
}
