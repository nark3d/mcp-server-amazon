import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { logged } from '../pages/logged.js'
import { extractSearchResults } from '../pages/search-extract.js'
import { RESULTS_LIST, searchRows } from '../pages/search-selectors.js'
import { READS_AMAZON } from './annotations.js'
import type { Guard } from './guard.js'
import { jsonResult, textResult } from './tool-result.js'

const RESULTS_READY = [...searchRows.selectors, RESULTS_LIST].join(', ')
const LONGEST_SEARCH = 200

const description =
  'Search for products on Amazon. Returns up to 20 products that match the search term. ' +
  'Always give the product link when a product is mentioned in the response.'

const inputSchema = {
  searchTerm: z
    .string()
    .min(1, { message: 'Search term cannot be empty.' })
    .max(LONGEST_SEARCH)
    .describe('What to search for, for example "usb c cable".'),
}

export function registerSearchProducts(server: McpServer, guard: Guard): void {
  const run = guard(async ({ searchTerm }: { searchTerm: string }, site) => {
    const url = `${site.origin}/s?k=${encodeURIComponent(searchTerm)}`
    const products = logged(extractSearchResults(await site.browser.read(url, RESULTS_READY), site.marketplace, new Date()))
    return products.length === 0 ? textResult('No products were found for that search.') : jsonResult(products)
  })
  server.registerTool('search-products', { title: 'Search Amazon', description, annotations: READS_AMAZON, inputSchema }, run)
}
